import { makeCanvas } from "./canvas";
import type { Source } from "./compose";
import { makeFromBitmap, type Made, type Recipe } from "./make";
import { decodePicture } from "./open";
import type { Rect } from "./size-plan";

/** Cuts a picture into pieces and writes each as a file of its own. */
export const splitPicture = async ({
  source: { file, page },
  pieces,
  recipe,
}: {
  source: Source;
  /** Areas in whole pixels of the picture. */
  pieces: readonly Rect[];
  recipe: Recipe;
}): Promise<Made[]> => {
  const { bitmap, format } = await decodePicture(file, page);
  try {
    const made: Made[] = [];
    for (const { x, y, width, height } of pieces) {
      const { canvas, context } = makeCanvas({ width, height });
      context.drawImage(bitmap, -x, -y);
      made.push(
        await makeFromBitmap({
          bitmap: canvas.transferToImageBitmap(),
          source: format,
          recipe,
        }),
      );
    }
    return made;
  } finally {
    bitmap.close();
  }
};
