import {
  BufferTarget,
  canEncodeAudio,
  canEncodeVideo,
  MkvOutputFormat,
  MovOutputFormat,
  Mp4OutputFormat,
  Quality,
  StreamTarget,
  WebMOutputFormat,
  type AudioCodec,
  type OutputFormat,
  type Target,
  type VideoCodec,
} from "mediabunny";

import type { Size } from "@/tools/image/_kit/size-plan";

import type { MadeMedia } from "./types";
import { videoFormat, type VideoKind } from "./video-formats";

/** Makes the wrapper for a kind of file. */
export const videoContainer = (
  kind: VideoKind,
  toDisk: boolean,
): OutputFormat => {
  if (kind === "webm") return new WebMOutputFormat();
  if (kind === "mkv") return new MkvOutputFormat();
  // With the index in front, a website can play the video before it is loaded completely.
  const fastStart = toDisk ? false : "in-memory";
  return kind === "mov"
    ? new MovOutputFormat({ fastStart })
    : new Mp4OutputFormat({ fastStart });
};

/** Finds the first picture format of a kind of file that this browser can write in a size. */
export const pickPicture = async (
  kind: VideoKind,
  size: Size,
): Promise<VideoCodec> => {
  const { pictures } = videoFormat(kind);
  for (const codec of pictures)
    if (await canEncodeVideo(codec, size)) return codec;
  return pictures[0];
};

/** Finds the first sound format that this browser can write, with a rate it accepts. */
export const pickSound = async (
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

/** Prepares where a new video goes: into memory, or straight to disk when the visitor chose a place. */
export const openVideoTarget = async (
  kind: VideoKind,
  stem: string,
  handle?: FileSystemFileHandle,
): Promise<{
  target: Target;
  /** Describes the finished file. */
  finish: (duration: number, notes: string[]) => Promise<MadeMedia>;
}> => {
  const memory = new BufferTarget();
  return {
    target: handle
      ? new StreamTarget(await handle.createWritable(), { chunked: true })
      : memory,
    finish: async (duration, notes) => {
      const data = handle
        ? undefined
        : new Blob([memory.buffer!], { type: videoFormat(kind).mime });
      return {
        name: handle?.name ?? `${stem}.${kind}`,
        size: data?.size ?? (await handle!.getFile()).size,
        data,
        duration,
        notes,
      };
    },
  };
};
