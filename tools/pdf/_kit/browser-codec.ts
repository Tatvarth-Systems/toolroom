import { stripJpeg } from "./jpeg";
import type { Codec } from "./pixels";
import { Problem } from "./problems";

/** Makes a canvas that works without a page, as in a worker. */
export const makeCanvas = (width: number, height: number) => {
  if (typeof OffscreenCanvas === "undefined")
    throw new Problem(
      "This browser is too old to change pictures. Update it, or use a recent Chrome, Edge, Firefox or Safari.",
    );
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new RangeError("out of memory");
  context.imageSmoothingQuality = "high";
  return { canvas, context };
};

/** The JPEG reader and writer of the browser. Colors pass through as the plain numbers they are. */
export const browserCodec: Codec = {
  read: async (jpeg, width, height) => {
    const bitmap = await createImageBitmap(new Blob([stripJpeg(jpeg)]), {
      colorSpaceConversion: "none",
      resizeWidth: width,
      resizeHeight: height,
      resizeQuality: "high",
    });
    const { context } = makeCanvas(width, height);
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const { data } = context.getImageData(0, 0, width, height);
    return { width, height, channels: 4, data };
  },
  write: async ({ width, height, data }, quality) => {
    const { canvas, context } = makeCanvas(width, height);
    for (let at = 3; at < data.length; at += 4) data[at] = 255;
    context.putImageData(new ImageData(data, width, height), 0, 0);
    const blob = await canvas.convertToBlob({ type: "image/jpeg", quality });
    return new Uint8Array(await blob.arrayBuffer());
  },
};
