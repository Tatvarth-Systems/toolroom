import { makeCanvas } from "./canvas";
import { makeFromBitmap, type Made, type Recipe } from "./make";
import { decodePicture } from "./open";
import { paintTile } from "./paint-tiles";
import type { Layout } from "./tiles";

/** A picture file, with the page when it has several. */
export type Source = { file: Blob; page?: number };

/** Puts parts of several pictures on a new one. Only one of them is unpacked at a time. */
export const composePictures = async ({
  sources,
  layout: { size, tiles, background, round },
  recipe,
}: {
  sources: readonly Source[];
  layout: Layout;
  recipe: Recipe;
}): Promise<Made> => {
  const { canvas, context } = makeCanvas(size);
  if (background) {
    context.fillStyle = background;
    context.fillRect(0, 0, size.width, size.height);
  }
  for (const [index, { file, page }] of sources.entries()) {
    const own = tiles.filter(({ source }) => source === index);
    if (!own.length) continue;
    const { bitmap } = await decodePicture(file, page);
    for (const tile of own) paintTile(context, bitmap, bitmap, tile, round);
    bitmap.close();
  }
  return makeFromBitmap({
    bitmap: canvas.transferToImageBitmap(),
    source: "Other",
    recipe,
  });
};
