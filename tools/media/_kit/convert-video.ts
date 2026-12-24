import {
  AudioSampleSource,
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
  VideoSample,
  WebMOutputFormat,
  type AudioCodec,
  type ConversionAudioOptions,
  type ConversionOptions,
  type ConversionVideoOptions,
  type InputAudioTrack,
  type OutputFormat,
  type QualityLevel,
} from "mediabunny";

import type { Rect, Size } from "@/tools/image/_kit/size-plan";

import type { Sound } from "./blocks";
import { changeSpeed } from "./change-speed";
import { addMp3Encoder } from "./mp3-encoder";
import { FRAMES, mainTracks, openInput } from "./open";
import { createFramer } from "./paint-frame";
import { NO_PICTURE, PICTURE_UNREADABLE, Problem } from "./problems";
import { readSound } from "./read-sound";
import { coverSound } from "./silence";
import { evenSize } from "./sizes";
import type { MadeMedia, Pcm, Range, Report } from "./types";
import { keeps, videoFormat, type VideoKind } from "./video-formats";
import { pumpSound } from "./write-sound";

/** What should become different. All of it is plain data, so that a page can compare it. */
export type VideoChange = {
  quality: QualityLevel;
  /** Writes the picture anew even where it could stay as it is. */
  always?: boolean;
  /** Keeps picture and sound as they are, whatever the kind of file. */
  asIs?: boolean;
  trim?: Range;
  /** Degrees clockwise, and then a mirror image if asked for. */
  turn?: { degrees: 0 | 90 | 180 | 270; mirror: boolean };
  /** The area that stays, in pixels after turning. */
  crop?: Rect;
  size?: Size;
  /** How the picture goes into a size of another shape: cut off, or with space of a color or "blur" around it. */
  fit?: "cover" | { fill: string };
  /** Frames a second at most. Above 30, the encoder is also told the rate, or it would write twice as much data as asked for. */
  mostFrames?: number;
  /** Bits a second, instead of the quality. */
  rates?: { picture: number; sound: number };
  /** 2 plays twice as fast. */
  speed?: { factor: number; keepPitch: boolean };
  /** Leaves the sound out. */
  mute?: boolean;
  /** Replaces parts of the sound with silence or a beep. */
  cover?: { ranges: readonly Range[]; beep: boolean };
};

/** Settings that every tool for videos shares. */
export type VideoJob = VideoChange & {
  file: File;
  kind: VideoKind;
  /** Name of the new file without its ending. */
  stem: string;
  /** Unpacked sound, for browsers in which the engine can't read it. */
  pcm?: Pcm;
  /** Where to write on disk, for results that are too large for memory. */
  handle?: FileSystemFileHandle;
};

/** Frames a second that no fast-forward needs to exceed. */
const ENOUGH_FRAMES = 30;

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

/** Draws every frame onto a canvas. That turns extra bright colors into normal ones, and leaves room for a frame around it. */
const createPainter = (size?: Size, fill?: string) => {
  const place = size && fill ? createFramer(size, fill) : undefined;
  let canvas: OffscreenCanvas | undefined;
  return (sample: VideoSample) => {
    const source = { width: sample.displayWidth, height: sample.displayHeight };
    canvas ??= new OffscreenCanvas(
      size?.width ?? source.width,
      size?.height ?? source.height,
    );
    const context = canvas.getContext("2d")!;
    if (place)
      place(context, source, (target, ...box) => sample.draw(target, ...box));
    else sample.draw(context, 0, 0, canvas.width, canvas.height);
    return canvas;
  };
};

/** Finds the first sound format that this browser can write, with a rate it accepts. */
const pickSound = async (
  codecs: readonly AudioCodec[],
  shape: { numberOfChannels: number; sampleRate: number },
  wanted: number,
): Promise<{ codec: AudioCodec; bitrate: number }> => {
  // Some browsers accept only a few rates for AAC, so the next higher ones are tried as well.
  const rates = [wanted, 64_000, 96_000, 128_000, 192_000].filter(
    (rate) => rate >= wanted,
  );
  for (const codec of codecs)
    for (const bitrate of rates)
      if (
        await canEncodeAudio(codec, {
          ...shape,
          quality: new Quality({ bitrate }),
        })
      )
        return { codec, bitrate };
  return { codec: codecs[0], bitrate: rates.at(-1) ?? wanted };
};

/** Tells whether the sound can stay without breaking the wanted rate. */
const isLean = async (audio: InputAudioTrack, most?: number) =>
  !most ||
  (await audio.computePacketStats(FRAMES)).averageBitrate <= most * 1.15;

/** Turns a video into a new file. Whatever can stay as it is gets copied without loss. */
export const convertVideo = async (
  job: VideoJob,
  report: Report,
): Promise<MadeMedia> => {
  const { file, pcm, kind, stem, handle } = job;
  const { quality, asIs, trim, turn, crop, fit, rates, speed, cover } = job;
  addMp3Encoder();
  const input = await openInput(file);
  const { video, audio } = await mainTracks(input);
  if (!video) throw new Problem(NO_PICTURE);
  const format = videoFormat(kind);
  const stays = keeps(kind, {
    picture: (await video.getCodec()) ?? undefined,
    sound: (await audio?.getCodec()) ?? undefined,
  });
  const copiesPicture = asIs || (stays.picture && !job.always);
  if (!copiesPicture && !(await video.canDecode()))
    throw new Problem(PICTURE_UNREADABLE);

  const notes: string[] = [];
  const videoOptions: ConversionVideoOptions = {
    ...(turn && { rotate: turn.degrees, flip: turn.mirror }),
  };
  if (!copiesPicture) {
    const shown = {
      width: await video.getDisplayWidth(),
      height: await video.getDisplayHeight(),
    };
    const isTurned = turn && turn.degrees % 180 !== 0;
    const size = evenSize(
      job.size ??
        crop ??
        (isTurned ? { width: shown.height, height: shown.width } : shown),
    );
    let codec = format.pictures[0];
    for (const candidate of format.pictures)
      if (await canEncodeVideo(candidate, size)) {
        codec = candidate;
        break;
      }
    const fill = typeof fit === "object" ? fit.fill : undefined;
    const paint =
      fill || (await video.hasHighDynamicRange())
        ? createPainter(fill ? size : undefined, fill)
        : undefined;
    const pace = (await video.computePacketStats(FRAMES)).averagePacketRate;
    const factor = speed?.factor ?? 1;
    // Frames that go by too fast to be seen would only make the file larger.
    const isDropping = factor > 1 && pace * factor > ENOUGH_FRAMES * 1.05;
    let last = -1;
    const frameRate =
      job.mostFrames && pace > Math.min(job.mostFrames, ENOUGH_FRAMES) * 1.05
        ? Math.min(job.mostFrames, Math.round(pace))
        : undefined;
    Object.assign(videoOptions, {
      codec,
      ...(crop && {
        crop: {
          left: crop.x,
          top: crop.y,
          width: crop.width,
          height: crop.height,
        },
      }),
      // With a frame around it, the picture is placed while painting.
      ...(fill
        ? { processedWidth: size.width, processedHeight: size.height }
        : { ...size, fit: fit === "cover" ? "cover" : "fill" }),
      ...(frameRate && { frameRate }),
      quality: new Quality(rates ? { bitrate: rates.picture } : { quality }),
      forceTranscode: true,
      // Players on some devices ignore the mark that says "turn me", so new pictures are written upright.
      allowTransformationMetadata: false,
      ...((paint || speed) && {
        process: (sample: VideoSample) => {
          if (!speed) return paint?.(sample) ?? sample;
          let timestamp = sample.timestamp / factor;
          let duration = sample.duration / factor;
          if (isDropping) {
            const place = Math.floor(timestamp * ENOUGH_FRAMES + 0.001);
            if (place === last) return null;
            last = place;
            timestamp = place / ENOUGH_FRAMES;
            duration = 1 / ENOUGH_FRAMES;
          }
          const picture = paint?.(sample);
          if (picture) return new VideoSample(picture, { timestamp, duration });
          sample.setTimestamp(timestamp);
          sample.setDuration(duration);
          return sample;
        },
      }),
    } satisfies ConversionVideoOptions);
  }

  const shape = {
    numberOfChannels: Math.min(2, (await audio?.getNumberOfChannels()) ?? 2),
    sampleRate: 48000,
  };
  // Sound with other samples in it is made here; the engine takes care of the rest.
  const isReworked = Boolean(audio && !job.mute && (speed || cover));
  const audioOptions: ConversionAudioOptions = {};
  let sound: Sound | undefined;
  if (isReworked) {
    const source = await readSound({ file, pcm });
    sound = cover
      ? { ...source, blocks: coverSound(source, cover.ranges, cover.beep) }
      : changeSpeed(source, speed!.factor, speed!.keepPitch);
  }
  const rewritesSound =
    audio && !asIs && !(stays.sound && (await isLean(audio, rates?.sound)));
  const written =
    isReworked || rewritesSound
      ? await pickSound(format.sounds, shape, rates?.sound ?? 192_000)
      : undefined;
  if (written && !isReworked)
    Object.assign(audioOptions, {
      codec: written.codec,
      ...shape,
      quality: new Quality({ bitrate: written.bitrate }),
    });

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
      track.id === audio?.id && !isReworked && !job.mute
        ? audioOptions
        : { discard: true },
    // Sound that is made here counts from zero, so the picture has to as well.
    trim: trim ?? (isReworked ? { start: 0 } : undefined),
    ...(asIs && { copy: { mode: "forced", shiftTolerance: Infinity } }),
    // The place and date a phone wrote into the video don't travel along.
    ...(isReworked ? { composable: true } : { tags: {} }),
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
  if (
    audio &&
    !isReworked &&
    !job.mute &&
    !conversion.utilizedTracks.some((track) => track.isAudioTrack())
  )
    notes.push(
      "The sound was left out, because this browser can't read or write its format.",
    );
  conversion.onProgress = (done) => report(done, 1);
  if (sound && written) {
    const track = new AudioSampleSource({
      codec: written.codec,
      quality: new Quality({ bitrate: written.bitrate }),
    });
    output.addAudioTrack(track);
    await output.start();
    // Side by side, because the file takes picture and sound of the same moment together.
    await Promise.all([
      conversion.execute(),
      pumpSound(track, sound, {
        sides: shape.numberOfChannels,
        rate: shape.sampleRate,
      }).then(() => track.close()),
    ]);
    await output.finalize();
  } else await conversion.execute();

  const data = handle
    ? undefined
    : new Blob([memory.buffer!], { type: format.mime });
  const length = trim
    ? trim.end - trim.start
    : (await video.computeDuration()) / (speed?.factor ?? 1);
  return {
    name: handle?.name ?? `${stem}.${kind}`,
    size: data?.size ?? (await handle!.getFile()).size,
    data,
    duration: length,
    notes,
  };
};
