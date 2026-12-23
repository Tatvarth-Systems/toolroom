import { installFace } from "@/tools/pdf/_marks/fonts";

import {
  paintBackdrop,
  planBackdrop,
  roomFor,
  type Backdrop,
} from "./backdrop";
import { makeCanvas, shrinkInSteps } from "./canvas";
import { snapRect } from "./crop-rect";
import { applyEffect, type Effect } from "./effects";
import {
  paintFrame,
  paintShape,
  planFrame,
  type Frame,
  type Shape,
} from "./frame";
import type { Mark } from "./marks";
import { paintMockup, planMockup, type Mockup } from "./mockup";
import { paintPicture, posedSize, scaleRect } from "./paint";
import { paintMarks } from "./paint-marks";
import { scaleSize, UPRIGHT, wholeOf, type Rect, type Turn } from "./size-plan";
import { fitScale } from "./tiles";
import { applyTone, isPlain, type Tone } from "./tone";
import { paintWatermark, type Watermark } from "./watermark";

/** What can be done to the look of a picture, in the order in which it happens. */
export type Dress = {
  tone?: Tone;
  effect?: Effect;
  /** Empty strip above the picture for a caption, in pixels of the picture. Marks on it have negative heights. */
  bar?: { height: number; color: string };
  /** Text, arrows and more, in pixels of the picture. */
  marks?: readonly Mark[];
  watermark?: Watermark;
  /** Space that brings the picture to another shape. */
  backdrop?: Backdrop;
  frame?: Frame;
  shape?: Shape;
  mockup?: Mockup;
};

export type Outfit = {
  turn?: Turn;
  tilt?: number;
  /** Area to keep, in pixels of the turned picture. */
  crop?: Rect;
  dress: Dress;
};

/** Loads the fonts that marks are written in. A missing one is replaced by the browser. */
const loadFonts = (marks: readonly Mark[]) =>
  Promise.all(
    marks.map((mark) =>
      mark.kind === "text"
        ? installFace({ font: mark.font, bold: mark.bold }).catch(
            () => undefined,
          )
        : mark.kind === "step" &&
          installFace({ font: "sans", bold: true }).catch(() => undefined),
    ),
  );

/** Turns, crops and dresses a picture. The same steps make the preview, for which `scale` says how much smaller than the real picture it is. */
export const dressPicture = async (
  bitmap: ImageBitmap,
  { turn = UPRIGHT, tilt = 0, crop, dress }: Outfit,
  scale = 1,
): Promise<OffscreenCanvas> => {
  const {
    tone,
    effect,
    bar,
    marks,
    watermark,
    backdrop,
    frame,
    shape,
    mockup,
  } = dress;
  const posed = posedSize(bitmap, { turn, tilt });
  const from = crop ? snapRect(scaleRect(crop, scale), posed) : wholeOf(posed);
  const size = { width: from.width, height: from.height };
  let { canvas, context } = makeCanvas(size);
  paintPicture(
    context,
    bitmap,
    bitmap,
    { turn, tilt },
    { from, to: wholeOf(size) },
  );
  const hasTone = tone && !isPlain(tone);
  if (hasTone || effect) {
    const image = context.getImageData(0, 0, size.width, size.height);
    if (hasTone) applyTone(image.data, size, tone);
    if (effect) applyEffect(image.data, size, effect);
    context.putImageData(image, 0, 0);
  }
  /** Goes on with a new canvas, on which the last one is drawn. */
  const swap = (
    next: ReturnType<typeof makeCanvas>,
    paint: (source: OffscreenCanvas) => void,
  ) => {
    const last = canvas;
    ({ canvas, context } = next);
    paint(last);
  };
  const above = bar ? Math.round(bar.height * scale) : 0;
  if (bar && above)
    swap(
      makeCanvas({ width: size.width, height: size.height + above }),
      (last) => {
        context.fillStyle = bar.color;
        context.fillRect(0, 0, size.width, above);
        context.drawImage(last, 0, above);
      },
    );
  if (marks?.length) {
    await loadFonts(marks);
    context.save();
    context.translate(0, above);
    context.scale(scale, scale);
    paintMarks(context, marks);
    context.restore();
  }
  if (watermark) await paintWatermark(context, size, watermark);
  /** Makes the picture smaller when what comes next would get too large. */
  const makeRoom = (room: number) => {
    if (room === 1) return;
    const { width, height } = scaleSize(canvas, room);
    swap(makeCanvas({ width, height }), (last) =>
      context.drawImage(
        shrinkInSteps(last.transferToImageBitmap(), room),
        0,
        0,
        width,
        height,
      ),
    );
  };
  if (backdrop) {
    makeRoom(roomFor(canvas, backdrop));
    swap(makeCanvas(planBackdrop(canvas, backdrop).size), (last) =>
      paintBackdrop(context, last, backdrop),
    );
  }
  if (frame)
    swap(makeCanvas(planFrame(canvas, frame).size), (last) =>
      paintFrame(context, last, frame),
    );
  if (shape)
    swap(makeCanvas(canvas), (last) => paintShape(context, last, shape));
  if (mockup) {
    if (mockup.device === "browser")
      await installFace({ font: "sans" }).catch(() => undefined);
    makeRoom(fitScale(planMockup(canvas, mockup).size));
    swap(makeCanvas(planMockup(canvas, mockup).size), (last) =>
      paintMockup(context, last, mockup),
    );
  }
  return canvas;
};
