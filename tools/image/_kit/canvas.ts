import { Problem } from "./problems";
import type { Size } from "./size-plan";

/** Makes a canvas that works in a worker, and checks that it really holds this many pixels. */
export const makeCanvas = ({ width, height }: Size) => {
  if (typeof OffscreenCanvas === "undefined")
    throw new Problem(
      "This browser is too old to change pictures. Update it, or use a recent Chrome, Edge, Firefox or Safari.",
    );
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new RangeError("out of memory");
  // Browsers give an empty canvas when it is too large, without an error.
  context.fillRect(width - 1, height - 1, 1, 1);
  if (!context.getImageData(width - 1, height - 1, 1, 1).data[3])
    throw new Problem(
      `A picture of ${width} × ${height} pixels is too large for this device. Choose a smaller size.`,
    );
  context.clearRect(width - 1, height - 1, 1, 1);
  context.imageSmoothingQuality = "high";
  return { canvas, context };
};

/**
 * Halves a picture until it is less than twice as large as needed. Some browsers skip
 * pixels when they shrink a picture a lot in one step, which makes fine lines jagged.
 */
export const shrinkInSteps = (
  picture: ImageBitmap,
  scale: number,
): ImageBitmap | OffscreenCanvas => {
  let current: ImageBitmap | OffscreenCanvas = picture;
  for (let left = scale; left <= 0.5; left *= 2) {
    const { canvas, context } = makeCanvas({
      width: Math.max(1, Math.round(current.width / 2)),
      height: Math.max(1, Math.round(current.height / 2)),
    });
    context.drawImage(current, 0, 0, canvas.width, canvas.height);
    current = canvas;
  }
  return current;
};
