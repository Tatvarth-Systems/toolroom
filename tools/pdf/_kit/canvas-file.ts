import { setDpi } from "./picture-dpi";

export type PictureType = "jpg" | "png" | "webp";

const MIMES: Record<PictureType, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

/** Whether this device can really draw on a canvas of a size. Too large ones stay empty without an error. */
export const canHold = (width: number, height: number): boolean => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return false;
  context.fillRect(width - 1, height - 1, 1, 1);
  try {
    return context.getImageData(width - 1, height - 1, 1, 1).data[3] === 255;
  } catch {
    return false;
  } finally {
    canvas.width = 0;
  }
};

/** Writes a canvas as a picture file. */
export const writeCanvas = async (
  canvas: HTMLCanvasElement,
  type: PictureType,
  { quality, dpi }: { quality?: number; dpi?: number } = {},
): Promise<Uint8Array<ArrayBuffer>> => {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, MIMES[type], quality),
  );
  if (!blob)
    throw new Error(
      "This device ran out of memory. Choose fewer dots per inch or fewer pages.",
    );
  // Browsers that don't know a format give a PNG without saying so.
  if (blob.type !== MIMES[type])
    throw new Error(
      `This browser can't write ${type === "webp" ? "WebP" : type.toUpperCase()} pictures. Choose JPG or PNG.`,
    );
  const bytes = new Uint8Array(await blob.arrayBuffer());
  return dpi ? setDpi(bytes, dpi) : bytes;
};
