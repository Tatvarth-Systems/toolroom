import { runJob } from "@/tools/image/_kit/run-job";

import { readFormat } from "./image-parts";

export type Photo = {
  /** The picture at full size, turned the right way up. */
  canvas: HTMLCanvasElement;
  name: string;
  /** Whether the file was a photo format, which suits JPEG better than PNG. */
  isPhoto: boolean;
  /** Set when the browser couldn't hold the full size. */
  reduced: boolean;
};

/** Sizes to try, in pixels. Some phones silently give an empty canvas above about 16 million. */
const PIXEL_LIMITS = [Infinity, 16_000_000, 4_000_000];

/** Draws a picture on a new canvas, or gives undefined when the browser can't hold that size. */
const drawAt = (
  bitmap: ImageBitmap,
  limit: number,
): HTMLCanvasElement | undefined => {
  const scale = Math.min(1, Math.sqrt(limit / (bitmap.width * bitmap.height)));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(bitmap.width * scale));
  canvas.height = Math.max(1, Math.floor(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) return undefined;
  // Marks the far corner first, to see whether the canvas really works.
  context.fillStyle = "#000";
  context.fillRect(canvas.width - 1, canvas.height - 1, 1, 1);
  const corner = context.getImageData(
    canvas.width - 1,
    canvas.height - 1,
    1,
    1,
  );
  if (!corner.data[3]) return undefined;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas;
};

/** Opens a picture for editing. Throws a sentence for the visitor when that isn't possible. */
export const openPhoto = async (file: File): Promise<Photo> => {
  const format = readFormat(
    new Uint8Array(
      await file
        .slice(0, 64)
        .arrayBuffer()
        .catch(() => new ArrayBuffer()),
    ),
  );
  const bitmap = await createImageBitmap(file).catch(() => {
    // Most browsers can't read the photos of iPhones, but our worker can.
    if (format === "HEIC") return runJob("open", { file });
    throw new Error("This file couldn't be opened as a picture.");
  });
  try {
    for (const limit of PIXEL_LIMITS) {
      const canvas = drawAt(bitmap, limit);
      if (canvas)
        return {
          canvas,
          name: file.name.replace(/\.[^.]+$/, "") || "picture",
          isPhoto: format === "JPEG" || format === "HEIC",
          reduced: canvas.width < bitmap.width,
        };
    }
  } finally {
    bitmap.close();
  }
  throw new Error("This picture is too large for this device.");
};

/** Makes a copy of a canvas, optionally smaller. */
export const copyCanvas = (
  source: HTMLCanvasElement,
  longest = Infinity,
): HTMLCanvasElement => {
  const scale = Math.min(1, longest / Math.max(source.width, source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  const context = canvas.getContext("2d");
  if (context) {
    context.imageSmoothingQuality = "high";
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
  }
  return canvas;
};

export type SaveType = "jpg" | "png";

/** Writes a canvas as a new image file, which holds nothing but the pixels. */
export const savePhoto = (
  canvas: HTMLCanvasElement,
  type: SaveType,
): Promise<Blob> => {
  let source = canvas;
  if (type === "jpg") {
    // JPEG has no see-through parts, and browsers would turn them black.
    source = document.createElement("canvas");
    source.width = canvas.width;
    source.height = canvas.height;
    const context = source.getContext("2d");
    if (context) {
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(canvas, 0, 0);
    }
  }
  return new Promise((resolve, reject) =>
    source.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new Error("The picture couldn't be saved.")),
      type === "jpg" ? "image/jpeg" : "image/png",
      0.92,
    ),
  );
};
