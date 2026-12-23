import { installFace } from "@/tools/pdf/_marks/fonts";

import {
  paintBackdrop,
  planBackdrop,
  roomFor,
  type Backdrop,
} from "./backdrop";
import { makeCanvas, shrinkInSteps } from "./canvas";
import { snapRect } from "./crop-rect";
import {
  paintFrame,
  paintShape,
  planFrame,
  type Frame,
  type Shape,
} from "./frame";
import type { Mark } from "./marks";
import { paintPicture, posedSize, scaleRect } from "./paint";
import { paintMarks } from "./paint-marks";
import { scaleSize, UPRIGHT, wholeOf, type Rect, type Turn } from "./size-plan";
import { applyTone, isPlain, type Tone } from "./tone";
import { paintWatermark, type Watermark } from "./watermark";

/** What can be done to the look of a picture, in the order in which it happens. */
export type Dress = {
  tone?: Tone;
  /** Text, arrows and more, in pixels of the picture. */
  marks?: readonly Mark[];
  watermark?: Watermark;
  /** Space that brings the picture to another shape. */
  backdrop?: Backdrop;
  frame?: Frame;
  shape?: Shape;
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
  const { tone, marks, watermark, backdrop, frame, shape } = dress;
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
  if (tone && !isPlain(tone)) {
    const image = context.getImageData(0, 0, size.width, size.height);
    applyTone(image.data, size, tone);
    context.putImageData(image, 0, 0);
  }
  if (marks?.length) {
    await loadFonts(marks);
    context.save();
    context.scale(scale, scale);
    paintMarks(context, marks);
    context.restore();
  }
  if (watermark) await paintWatermark(context, size, watermark);
  /** Goes on with a new canvas, on which the last one is drawn. */
  const swap = (
    next: ReturnType<typeof makeCanvas>,
    paint: (source: OffscreenCanvas) => void,
  ) => {
    const last = canvas;
    ({ canvas, context } = next);
    paint(last);
  };
  if (backdrop) {
    const room = roomFor(canvas, backdrop);
    if (room < 1) {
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
    }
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
  return canvas;
};
