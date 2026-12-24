import {
  BufferTarget,
  canEncodeAudio,
  canEncodeVideo,
  Conversion,
  MkvOutputFormat,
  MovOutputFormat,
  Mp4OutputFormat,
  Output,
  Quality,
  StreamTarget,
  WebMOutputFormat,
  type ConversionAudioOptions,
  type ConversionOptions,
  type ConversionVideoOptions,
  type OutputFormat,
  type QualityLevel,
  type VideoSample,
} from "mediabunny";

import { addMp3Encoder } from "./mp3-encoder";
import { mainTracks, openInput } from "./open";
import { NO_PICTURE, PICTURE_UNREADABLE, Problem } from "./problems";
import type { MadeMedia, Report } from "./types";
import { keeps, videoFormat, type VideoKind } from "./video-formats";

/** Settings that every tool for videos shares. */
export type VideoJob = {
  file: File;
  kind: VideoKind;
  /** Name of the new file without its ending. */
  stem: string;
  quality: QualityLevel;
  /** Writes the picture anew even where it could stay as it is. */
  always?: boolean;
  /** Keeps picture and sound as they are, whatever the kind of file. */
  asIs?: boolean;
  trim?: { start: number; end: number };
  /** Where to write on disk, for results that are too large for memory. */
  handle?: FileSystemFileHandle;
};

/** Makes the wrapper for a kind of file. */
const container = (kind: VideoKind, toDisk: boolean): OutputFormat => {
  if (kind === "webm") return new WebMOutputFormat();
  if (kind === "mkv") return new MkvOutputFormat();
  // With the index in front, a website can play the video before it is loaded completely.
  const fastStart = toDisk ? false : "in-memory";
  return kind === "mov"
    ? new MovOutputFormat({ fastStart })
    : new Mp4OutputFormat({ fastStart });
};

/** Rounds a length in pixels to an even number. */
const makeEven = (pixels: number): number =>
  Math.max(2, Math.round(pixels / 2) * 2);

/** Draws a frame with extra bright colors onto a normal canvas, which turns them into normal ones. */
const calmColors = () => {
  let canvas: OffscreenCanvas | undefined;
  return (sample: VideoSample) => {
    canvas ??= new OffscreenCanvas(sample.displayWidth, sample.displayHeight);
    sample.draw(canvas.getContext("2d")!, 0, 0, canvas.width, canvas.height);
    return canvas;
  };
};

/** Turns a video into a new file. Whatever can stay as it is gets copied without loss. */
export const convertVideo = async (
  { file, kind, stem, quality, always, asIs, trim, handle }: VideoJob,
  report: Report,
): Promise<MadeMedia> => {
  addMp3Encoder();
  const input = await openInput(file);
  const { video, audio } = await mainTracks(input);
  if (!video) throw new Problem(NO_PICTURE);
  const format = videoFormat(kind);
  const stays = keeps(kind, {
    picture: (await video.getCodec()) ?? undefined,
    sound: (await audio?.getCodec()) ?? undefined,
  });
  const copiesPicture = asIs || (stays.picture && !always);
  if (!copiesPicture && !(await video.canDecode()))
    throw new Problem(PICTURE_UNREADABLE);

  const notes: string[] = [];
  const videoOptions: ConversionVideoOptions = {};
  if (!copiesPicture) {
    // Encoders take only even sizes.
    const size = {
      width: makeEven(await video.getDisplayWidth()),
      height: makeEven(await video.getDisplayHeight()),
    };
    let codec = format.pictures[0];
    for (const candidate of format.pictures)
      if (await canEncodeVideo(candidate, size)) {
        codec = candidate;
        break;
      }
    Object.assign(videoOptions, {
      codec,
      ...size,
      fit: "fill",
      quality: new Quality({ quality }),
      forceTranscode: true,
      // Players on some devices ignore the mark that says "turn me", so new pictures are written upright.
      allowTransformationMetadata: false,
      ...((await video.hasHighDynamicRange()) && { process: calmColors() }),
    });
  }

  const audioOptions: ConversionAudioOptions = {};
  if (audio && !stays.sound && !asIs) {
    const shape = {
      numberOfChannels: Math.min(2, await audio.getNumberOfChannels()),
      sampleRate: 48000,
    };
    let codec = format.sounds[0];
    for (const candidate of format.sounds)
      if (await canEncodeAudio(candidate, shape)) {
        codec = candidate;
        break;
      }
    Object.assign(audioOptions, {
      codec,
      ...shape,
      quality: new Quality({ bitrate: 192000 }),
    });
  }

  const memory = new BufferTarget();
  const output = new Output({
    format: container(kind, Boolean(handle)),
    target: handle
      ? new StreamTarget(await handle.createWritable(), { chunked: true })
      : memory,
  });
  const options: ConversionOptions = {
    input,
    output,
    video: (track) =>
      track.id === video.id ? videoOptions : { discard: true },
    audio: (track) =>
      track.id === audio?.id ? audioOptions : { discard: true },
    trim,
    ...(asIs && { copy: { mode: "forced", shiftTolerance: Infinity } }),
    // The place and date a phone wrote into the video don't travel along.
    tags: {},
    showWarnings: false,
  };
  const conversion = await Conversion.init(options);
  const hasPicture = conversion.utilizedTracks.some((track) =>
    track.isVideoTrack(),
  );
  if (!conversion.isValid || !hasPicture)
    throw new Problem(
      "This browser can't write this kind of video. Choose another format, or try current Chrome or Edge.",
    );
  if (audio && !conversion.utilizedTracks.some((track) => track.isAudioTrack()))
    notes.push(
      "The sound was left out, because this browser can't read or write its format.",
    );
  conversion.onProgress = (done) => report(done, 1);
  await conversion.execute();

  const data = handle
    ? undefined
    : new Blob([memory.buffer!], { type: format.mime });
  return {
    name: handle?.name ?? `${stem}.${kind}`,
    size: data?.size ?? (await handle!.getFile()).size,
    data,
    duration: trim ? trim.end - trim.start : await video.computeDuration(),
    notes,
  };
};
