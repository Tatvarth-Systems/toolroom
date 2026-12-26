import {
  AudioSampleSource,
  CanvasSource,
  EncodedPacketSink,
  EncodedVideoPacketSource,
  Output,
  Quality,
  VideoSampleSink,
  type InputAudioTrack,
  type InputVideoTrack,
  type QualityLevel,
} from "mediabunny";

import type { Size } from "@/tools/image/_kit/size-plan";

import type { Block, Sound } from "../_kit/blocks";
import { mainTracks, openInput } from "../_kit/open";
import { createFramer } from "../_kit/paint-frame";
import { NO_PICTURE, PICTURE_UNREADABLE, Problem } from "../_kit/problems";
import { readSound } from "../_kit/read-sound";
import { evenSize } from "../_kit/sizes";
import { cutToLength, fitBlocks, silence } from "../_kit/sound-tools";
import type { AudioSource, MadeMedia, Report } from "../_kit/types";
import { videoFormat, type VideoKind } from "../_kit/video-formats";
import { pumpSound } from "../_kit/write-sound";
import {
  openVideoTarget,
  pickPicture,
  pickSound,
  videoContainer,
} from "../_kit/write-video";
import { edgeShare } from "./logic";

export type MergeJob = {
  clips: readonly AudioSource[];
  kind: VideoKind;
  stem: string;
  /** Moves the pictures over as they are; only for clips that `matchClips` found to be alike. */
  copies: boolean;
  /** Size of the new video; the first clip decides when it is left out. */
  size?: Size;
  /** What goes around clips of another shape: a color, "blur", or "cover" to cut off their edges. */
  fill: string;
  quality: QualityLevel;
  /** Seconds in which each clip goes to black and comes back. */
  fade: number;
  mute: boolean;
  handle?: FileSystemFileHandle;
};

/** One clip with its tracks and its place in the new video. */
type Part = {
  source: AudioSource;
  video: InputVideoTrack;
  audio: InputAudioTrack | null;
  /** Where the clip begins in its own file, since not all files count from zero. */
  start: number;
  length: number;
  /** Where it begins in the new video. */
  offset: number;
};

const SOUND = { numberOfChannels: 2, sampleRate: 48000 };

/** Frames closer together than this, in seconds, are left out. */
const CLOSEST = 0.9 / 60;

/** How far a first picture may lie before the start of its clip, in seconds. */
const TOLERANCE = 0.001;

/** Opens the clips and lines them up. */
const lineUp = async (
  clips: readonly AudioSource[],
  mute: boolean,
): Promise<Part[]> => {
  const parts: Part[] = [];
  let offset = 0;
  for (const source of clips) {
    const input = await openInput(source.file);
    const { video, audio } = await mainTracks(input);
    if (!video) throw new Problem(`${source.file.name}: ${NO_PICTURE}`);
    const tracks = [video, mute ? null : audio].filter((track) => track);
    const start = Math.max(
      0,
      await input.getFirstTimestamp(tracks as InputVideoTrack[]),
    );
    const end = await input.computeDuration(tracks as InputVideoTrack[]);
    const length = Math.max(0, end - start);
    parts.push({ source, video, audio, start, length, offset });
    offset += length;
  }
  return parts;
};

/** Compares two pieces of data. */
const isSame = (a: AllowSharedBufferSource, b: AllowSharedBufferSource) => {
  const [one, two] = [a, b].map((data) =>
    ArrayBuffer.isView(data)
      ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength)
      : new Uint8Array(data),
  );
  return (
    one.length === two.length && one.every((byte, index) => byte === two[index])
  );
};

/** Tells whether clips were recorded so much alike that their pictures can follow each other without being written anew. */
export const matchClips = async ({
  files,
  kind,
}: {
  files: readonly File[];
  kind: VideoKind;
}): Promise<{ match: boolean }> => {
  const parts = await lineUp(
    files.map((file) => ({ file })),
    true,
  );
  const looks = await Promise.all(
    parts.map(async ({ video }) => ({
      name: await video.getCodec(),
      config: await video.getDecoderConfig(),
      turn: `${await video.getRotation()} ${await video.getFlip()}`,
      first: await new EncodedPacketSink(video).getFirstPacket(),
    })),
  );
  const [{ name, config, turn }] = looks;
  const isKnown = videoFormat(kind).pictures.some((codec) => codec === name);
  // Such formats describe their pictures in a header; without one there is nothing to compare.
  const needsHeader = name === "avc" || name === "hevc";
  if (!isKnown || !config || (needsHeader && !config.description))
    return { match: false };
  return {
    match: looks.every(
      (look) =>
        look.name === name &&
        look.turn === turn &&
        look.config?.codec === config.codec &&
        look.config.codedWidth === config.codedWidth &&
        look.config.codedHeight === config.codedHeight &&
        (config.description
          ? look.config.description &&
            isSame(look.config.description, config.description)
          : !look.config.description) &&
        look.first?.type === "key" &&
        look.first.timestamp >= -TOLERANCE,
    ),
  };
};

/** Moves the pictures of all clips over without changing them. */
const copyPictures = async (
  parts: readonly Part[],
  source: EncodedVideoPacketSource,
  tell: (time: number) => void,
) => {
  const config = (await parts[0].video.getDecoderConfig())!;
  let isFirst = true;
  for (const { video, start, offset } of parts)
    for await (const packet of new EncodedPacketSink(video).packets()) {
      const timestamp = Math.max(0, packet.timestamp - start) + offset;
      await source.add(
        packet.clone({ timestamp }),
        isFirst ? { decoderConfig: config } : undefined,
      );
      isFirst = false;
      tell(timestamp);
    }
};

/** Draws the pictures of all clips into one frame. */
const paintPictures = async (
  parts: readonly Part[],
  { size, fill, fade }: { size: Size; fill: string; fade: number },
  canvas: OffscreenCanvas,
  source: CanvasSource,
  tell: (time: number) => void,
) => {
  const context = canvas.getContext("2d", { alpha: false })!;
  context.imageSmoothingQuality = "high";
  const place = fill === "cover" ? undefined : createFramer(size, fill);
  let last = -Infinity;
  for (const [index, { video, start, length, offset }] of parts.entries()) {
    let isFirst = true;
    for await (const sample of new VideoSampleSink(video).samples()) {
      const time = isFirst ? 0 : Math.max(0, sample.timestamp - start);
      const timestamp = offset + time;
      // The first picture of a clip always counts, so that no clip begins with the end of the one before.
      if ((!isFirst && timestamp - last < CLOSEST) || time >= length) {
        sample.close();
        continue;
      }
      const { displayWidth: width, displayHeight: height } = sample;
      if (place)
        place(context, { width, height }, (target, ...box) =>
          sample.draw(target, ...box),
        );
      else {
        const zoom = Math.max(size.width / width, size.height / height);
        sample.draw(
          context,
          (size.width - width * zoom) / 2,
          (size.height - height * zoom) / 2,
          width * zoom,
          height * zoom,
        );
      }
      const light = edgeShare(time, length, fade, {
        isFirst: index === 0,
        isLast: index === parts.length - 1,
      });
      if (light < 1) {
        context.fillStyle = `rgb(0 0 0 / ${1 - light})`;
        context.fillRect(0, 0, size.width, size.height);
      }
      const { duration } = sample;
      sample.close();
      await source.add(
        timestamp,
        Math.max(0.001, Math.min(duration || 1 / 30, length - time)),
        { keyFrame: isFirst },
      );
      last = timestamp;
      isFirst = false;
      tell(timestamp);
    }
  }
};

/** Plays the sound of all clips one after another, with silence where a clip has none. */
const joinSound = (
  parts: readonly Part[],
  fade: number,
  notes: string[],
): Sound => {
  const { numberOfChannels: channels, sampleRate } = SOUND;
  const last = parts.at(-1)!;
  const duration = last.offset + last.length;
  /** Reads one clip. */
  const open = async (
    part: Part,
  ): Promise<AsyncIterable<Block> | undefined> => {
    const { source, audio, start, length } = part;
    if (!audio) return undefined;
    if (!source.pcm && !(await audio.canDecode())) {
      notes.push(
        `${source.file.name} is silent in the new video, because this browser can't read its sound.`,
      );
      return undefined;
    }
    const sound = await readSound(source, { start, end: start + length });
    return fitBlocks(sound, channels, sampleRate);
  };
  /** Plays all clips. */
  async function* play(): AsyncGenerator<Block> {
    for (const [index, part] of parts.entries()) {
      // Counted from the start each time, so that rounding never adds up.
      const from = Math.round(part.offset * sampleRate);
      const total = Math.round((part.offset + part.length) * sampleRate) - from;
      const blocks = (await open(part)) ?? silence(total, channels);
      const ends = { isFirst: index === 0, isLast: index === parts.length - 1 };
      let position = 0;
      for await (const block of cutToLength(blocks, total, channels)) {
        const at = position;
        yield fade
          ? block.map((samples) =>
              samples.map(
                (value, place) =>
                  value *
                  edgeShare((at + place) / sampleRate, part.length, fade, ends),
              ),
            )
          : block;
        position += block[0].length;
      }
    }
  }
  return { sampleRate, channels, duration, blocks: play() };
};

/** Joins clips into one video. */
export const mergeVideos = async (
  job: MergeJob,
  report: Report,
): Promise<MadeMedia> => {
  const { clips, kind, stem, copies, fill, quality, fade, mute, handle } = job;
  const parts = await lineUp(clips, mute);
  const [{ video: first }] = parts;
  const notes: string[] = [];
  const last = parts.at(-1)!;
  const duration = last.offset + last.length;
  /** Tells how far the picture is. */
  const tell = (time: number) => report(Math.min(time, duration), duration);
  const { target, finish } = await openVideoTarget(kind, stem, handle);
  const output = new Output({
    format: videoContainer(kind, Boolean(handle)),
    target,
  });

  let write: () => Promise<void>;
  if (copies) {
    const source = new EncodedVideoPacketSource((await first.getCodec())!);
    output.addVideoTrack(source, {
      rotation: await first.getRotation(),
      flip: await first.getFlip(),
    });
    write = () => copyPictures(parts, source, tell).then(() => source.close());
  } else {
    for (const { source, video } of parts)
      if (!(await video.canDecode()))
        throw new Problem(`${source.file.name}: ${PICTURE_UNREADABLE}`);
    const size = evenSize(
      job.size ?? {
        width: await first.getDisplayWidth(),
        height: await first.getDisplayHeight(),
      },
    );
    const canvas = new OffscreenCanvas(size.width, size.height);
    const source = new CanvasSource(canvas, {
      codec: await pickPicture(kind, size),
      quality: new Quality({ quality }),
    });
    output.addVideoTrack(source);
    write = () =>
      paintPictures(parts, { size, fill, fade }, canvas, source, tell).then(
        () => source.close(),
      );
  }

  if (mute || !parts.some(({ audio }) => audio)) {
    await output.start();
    await write();
  } else {
    const { codec, bitrate } = await pickSound(
      videoFormat(kind).sounds,
      SOUND,
      192_000,
    );
    const track = new AudioSampleSource({
      codec,
      quality: new Quality({ bitrate }),
    });
    output.addAudioTrack(track);
    await output.start();
    await Promise.all([
      write(),
      pumpAll(track, joinSound(parts, copies ? 0 : fade, notes)),
    ]);
  }
  await output.finalize();
  return finish(duration, notes);
};

/** Writes the whole sound and closes its track. */
const pumpAll = async (track: AudioSampleSource, sound: Sound) => {
  await pumpSound(track, sound, {
    sides: SOUND.numberOfChannels,
    rate: SOUND.sampleRate,
  });
  track.close();
};
