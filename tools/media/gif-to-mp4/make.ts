import { CanvasSource, Output, Quality, type QualityLevel } from "mediabunny";

import { playGif } from "@/tools/image/_kit/gif-frames";
import { Problem as PictureProblem } from "@/tools/image/_kit/problems";
import { readGif } from "@/tools/image/_kit/read-gif";
import type { Size } from "@/tools/image/_kit/size-plan";

import { Problem } from "../_kit/problems";
import type { MadeMedia, Report } from "../_kit/types";
import type { VideoKind } from "../_kit/video-formats";
import {
  openVideoTarget,
  pickPicture,
  videoContainer,
} from "../_kit/write-video";
import { turnsFor, videoSize } from "./logic";

export type GifFacts = Size & { frames: number; seconds: number };

/** Passes on sentences for the visitor from the reader, which belongs to the picture tools. */
const explain = async <T>(work: () => Promise<T>): Promise<T> => {
  try {
    return await work();
  } catch (problem) {
    if (problem instanceof PictureProblem) throw new Problem(problem.message);
    throw problem;
  }
};

/** Takes a first look at a GIF. */
export const inspectGif = ({ file }: { file: Blob }): Promise<GifFacts> =>
  explain(async () => {
    const head = new Uint8Array(await file.slice(0, 4).arrayBuffer());
    if (String.fromCharCode(...head) !== "GIF8")
      throw new Problem(
        "This isn't a GIF. Many moving pictures from chats and websites are WebP or MP4 files, even when they are called GIF.",
      );
    const gif = readGif(await file.arrayBuffer());
    let time = 0;
    for (let index = 0; index < gif.count; index += 1)
      time += gif.read(index).delay;
    return { ...gif.size, frames: gif.count, seconds: time / 1000 };
  });

/** Turns a GIF into a video. */
export const gifToVideo = (
  {
    file,
    kind,
    quality,
    short,
    least,
    background,
    stem,
  }: {
    file: File;
    kind: VideoKind;
    quality: QualityLevel;
    /** Enlarges small GIFs until the shorter side has this many pixels. */
    short?: number;
    /** Shortest length of the video in seconds; the GIF is repeated until then. */
    least: number;
    /** Color behind see-through places, which a video can't have. */
    background: string;
    stem: string;
  },
  report: Report,
): Promise<MadeMedia> =>
  explain(async () => {
    const facts = await inspectGif({ file });
    const size = videoSize(facts, short);
    const turns = turnsFor(facts.seconds, least);
    const canvas = new OffscreenCanvas(size.width, size.height);
    const context = canvas.getContext("2d", { alpha: false })!;
    context.imageSmoothingQuality = "high";
    context.fillStyle = background;
    const { target, finish } = await openVideoTarget(kind, stem);
    const output = new Output({ format: videoContainer(kind, false), target });
    const source = new CanvasSource(canvas, {
      codec: await pickPicture(kind, size),
      quality: new Quality({ quality }),
    });
    output.addVideoTrack(source);
    await output.start();
    let time = 0;
    let done = 0;
    for (let turn = 0; turn < turns; turn += 1)
      await playGif(file, async (picture, _, delay) => {
        context.fillRect(0, 0, size.width, size.height);
        context.drawImage(picture, 0, 0, size.width, size.height);
        await source.add(time / 1000, delay / 1000);
        time += delay;
        done += 1;
        report(done, turns * facts.frames);
      });
    source.close();
    await output.finalize();
    return finish(time / 1000, []);
  });
