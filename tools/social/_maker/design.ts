import { makeCanvas } from "@/tools/image/_kit/canvas";
import type { Source } from "@/tools/image/_kit/compose";
import { dressPicture, type Dress } from "@/tools/image/_kit/dress";
import {
  makeFromBitmap,
  type Made,
  type Recipe,
} from "@/tools/image/_kit/make";
import { decodePicture } from "@/tools/image/_kit/open";
import type { Size } from "@/tools/image/_kit/size-plan";

import { paintGround, type Ground } from "./ground";

/** Makes a picture from a background and what lies on it. Runs in the image worker. */
export const makeDesign = async ({
  size,
  ground,
  photo,
  dress,
  recipe,
}: {
  size: Size;
  ground: Ground;
  /** The photo of the background, if it has one. */
  photo?: Source;
  /** Texts and logo. */
  dress: Dress;
  recipe: Recipe;
}): Promise<Made> => {
  const { canvas, context } = makeCanvas(size);
  if (photo && ground.kind === "photo") {
    const { bitmap } = await decodePicture(photo.file, photo.page);
    paintGround(context, size, ground, { bitmap, real: bitmap });
    bitmap.close();
  } else paintGround(context, size, ground);
  const plain = canvas.transferToImageBitmap();
  try {
    const dressed = await dressPicture(plain, { dress });
    return await makeFromBitmap({
      bitmap: dressed.transferToImageBitmap(),
      source: "Other",
      recipe,
    });
  } finally {
    plain.close();
  }
};
