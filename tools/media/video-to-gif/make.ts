import { GIFEncoder } from "gifenc";
import { CanvasSink } from "mediabunny";

import type { Indexed } from "@/tools/image/_kit/palette";
import type { Size } from "@/tools/image/_kit/size-plan";
import { toFrame } from "@/tools/image/_kit/write-gif";

import { mainTracks, openInput } from "../_kit/open";
import { NO_PICTURE, PICTURE_UNREADABLE, Problem } from "../_kit/problems";
import type { MadeMedia, Range, Report } from "../_kit/types";
import { keepChanges, planMoments } from "./logic";

/** Turns a part of a video into a GIF. */
export const makeGif = async (
  {
    file,
    range,
    size,
    delay,
    colors,
    speed,
    plays,
    stem,
  }: {
    file: File;
    range: Range;
    size: Size;
    /** Milliseconds each picture is shown, in steps of ten. */
    delay: number;
    colors: number;
    speed: number;
    /** How often it plays; 0 means forever. */
    plays: number;
    stem: string;
  },
  report: Report,
): Promise<MadeMedia> => {
  const { video } = await mainTracks(await openInput(file));
  if (!video) throw new Problem(NO_PICTURE);
  if (!(await video.canDecode())) throw new Problem(PICTURE_UNREADABLE);
  const first = await video.getFirstTimestamp();
  const moments = planMoments(range, delay, speed).map((time) =>
    Math.max(first, time),
  );
  const sink = new CanvasSink(video, { ...size, fit: "fill", poolSize: 1 });
  const encoder = GIFEncoder();
  let shown: Uint8ClampedArray | undefined;
  let waiting: { frame: Indexed; delay: number } | undefined;
  let isStart = true;

  /** Writes the picture that was waiting to learn how long it is shown. */
  const flush = () => {
    if (!waiting) return;
    const { frame } = waiting;
    const isClear = frame.colors[0][3] === 0;
    encoder.writeFrame(frame.pixels, frame.width, frame.height, {
      palette: frame.colors.map((color) => color.slice(0, 3)),
      delay: waiting.delay,
      ...(isStart && {
        // The file says how often it is repeated after the first time.
        repeat: plays === 0 ? 0 : plays === 1 ? -1 : plays - 1,
      }),
      transparent: isClear,
      transparentIndex: 0,
      // Each picture stays, so that the next one needs only what changed.
      dispose: 1,
    });
    isStart = false;
  };

  let done = 0;
  for await (const picture of sink.canvasesAtTimestamps(moments)) {
    done += 1;
    report(done, moments.length);
    if (!picture) continue;
    const context = picture.canvas.getContext(
      "2d",
    ) as OffscreenCanvasRenderingContext2D;
    const image = context.getImageData(0, 0, size.width, size.height);
    if (!shown) shown = image.data.slice();
    else if (!keepChanges(image.data, shown)) {
      waiting!.delay += delay;
      continue;
    }
    flush();
    waiting = { frame: toFrame(image, colors), delay };
  }
  if (!waiting) throw new Problem(NO_PICTURE);
  flush();
  encoder.finish();
  const data = new Blob([encoder.bytes()], { type: "image/gif" });
  return {
    name: `${stem}.gif`,
    size: data.size,
    data,
    duration: (moments.length * delay) / 1000,
    notes: [],
  };
};
