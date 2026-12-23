import { makeCanvas, shrinkInSteps } from "./canvas";
import type { SourceFormat } from "./formats";
import { decodePicture } from "./open";
import { scaleSize, type Size } from "./size-plan";

export type Look = Size & {
  format: SourceFormat;
  animated: boolean;
  pages: number;
  /** A small version as a data: address. */
  thumb: string;
  /** A version for the screen. */
  preview?: ImageBitmap;
};

const THUMB = 160;

/** Draws a smaller version of a picture that is at most this long. */
const reduce = (bitmap: ImageBitmap, longest: number): OffscreenCanvas => {
  const scale = Math.min(1, longest / Math.max(bitmap.width, bitmap.height));
  const { canvas, context } = makeCanvas(scaleSize(bitmap, scale));
  context.drawImage(
    shrinkInSteps(bitmap, scale),
    0,
    0,
    canvas.width,
    canvas.height,
  );
  return canvas;
};

/** Writes a blob as a data: address, the only kind of picture address the site allows. */
export const toDataUrl = async (blob: Blob): Promise<string> => {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let text = "";
  for (let i = 0; i < bytes.length; i += 8192)
    text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return `data:${blob.type};base64,${btoa(text)}`;
};

/** Opens a picture and tells what it is, with a small version to show. */
export const lookAt = async ({
  file,
  page,
  preview,
}: {
  file: Blob;
  page?: number;
  /** Longest side of the version for the screen; leave out for none. */
  preview?: number;
}): Promise<Look> => {
  const { bitmap, format, animated, pages } = await decodePicture(file, page);
  try {
    return {
      width: bitmap.width,
      height: bitmap.height,
      format,
      animated,
      pages,
      // PNG keeps see-through parts, and at this size the file is small anyway.
      thumb: await toDataUrl(await reduce(bitmap, THUMB).convertToBlob()),
      ...(preview && {
        preview: reduce(bitmap, preview).transferToImageBitmap(),
      }),
    };
  } finally {
    bitmap.close();
  }
};
