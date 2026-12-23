import { clearPaper } from "@/tools/pdf/sign-pdf/clear-paper";

import { makeCanvas, shrinkInSteps } from "./canvas";
import { makeFromBitmap, type Made, type Recipe } from "./make";
import { decodePicture } from "./open";
import { Problem } from "./problems";
import { wholeOf, type Rect } from "./size-plan";

/** How to take the paper away from behind ink. */
export type Ink = {
  /** From 0 to 100; more keeps fainter strokes. */
  strength: number;
  /** HEX color for the strokes. */
  color: string;
};

/** Longest side worked with, which is plenty for a signature. */
const LONGEST = 2000;

/** Reads a HEX color as three numbers. */
const toChannels = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

/** Cuts out the ink of a picture on a see-through ground, with a little room around it. */
export const cutInk = (
  bitmap: ImageBitmap,
  crop: Rect,
  { strength, color }: Ink,
): ImageBitmap => {
  const scale = Math.min(1, LONGEST / Math.max(crop.width, crop.height));
  const size = {
    width: Math.max(1, Math.round(crop.width * scale)),
    height: Math.max(1, Math.round(crop.height * scale)),
  };
  const { context } = makeCanvas(size);
  const small = shrinkInSteps(bitmap, scale);
  const step = small.width / bitmap.width;
  context.drawImage(
    small,
    crop.x * step,
    crop.y * step,
    crop.width * step,
    crop.height * step,
    0,
    0,
    size.width,
    size.height,
  );
  const cut = clearPaper(
    context.getImageData(0, 0, size.width, size.height),
    strength / 100,
    toChannels(color),
  );
  if (!cut)
    throw new Problem(
      "No ink was found in the marked part. Raise the strength, or mark the signature again.",
    );
  const room = Math.round(Math.max(cut.width, cut.height) * 0.03);
  const made = makeCanvas({
    width: cut.width + 2 * room,
    height: cut.height + 2 * room,
  });
  made.context.putImageData(
    new ImageData(
      cut.data as Uint8ClampedArray<ArrayBuffer>,
      cut.width,
      cut.height,
    ),
    room,
    room,
  );
  return made.canvas.transferToImageBitmap();
};

/** Makes a picture of the ink alone; the crop of the recipe says where to look for it. */
export const makeInk = async ({
  file,
  page,
  recipe: { crop, ...recipe },
  ink,
}: {
  file: Blob;
  page?: number;
  recipe: Recipe;
  ink: Ink;
}): Promise<Made> => {
  const { bitmap } = await decodePicture(file, page);
  try {
    const cut = cutInk(bitmap, crop ?? wholeOf(bitmap), ink);
    return await makeFromBitmap({ bitmap: cut, source: "PNG", recipe });
  } finally {
    bitmap.close();
  }
};
