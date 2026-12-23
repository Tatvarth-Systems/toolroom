import { makeCanvas, shrinkInSteps } from "./canvas";
import { cutInk, type Ink } from "./ink";
import { planJoin } from "./join-plan";
import { makeFromBitmap, type Made, type Recipe } from "./make";
import { decodePicture } from "./open";
import { scaleSize, wholeOf } from "./size-plan";

type Source = { file: Blob; page?: number };

/** Longest side of the photo that is worked with. */
const LONGEST = 2400;

/** Puts a photo and a signature on one white picture. */
export const makeJoined = async ({
  photo,
  sign,
  ink,
  recipe,
  ...options
}: {
  photo: Source;
  sign: Source;
  /** Takes the paper away from behind the signature. */
  ink?: Ink;
  recipe: Recipe;
  side: "below" | "beside";
  share: number;
}): Promise<Made> => {
  const { bitmap: face } = await decodePicture(photo.file, photo.page);
  const { bitmap: paper } = await decodePicture(sign.file, sign.page);
  try {
    const name = ink ? cutInk(paper, wholeOf(paper), ink) : paper;
    const scale = Math.min(1, LONGEST / Math.max(face.width, face.height));
    const plan = planJoin(scaleSize(face, scale), name, options);
    const { canvas, context } = makeCanvas(plan.size);
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    /** Draws one of the two in its place. */
    const put = (picture: ImageBitmap, to: typeof plan.photo) =>
      context.drawImage(
        shrinkInSteps(picture, to.width / picture.width),
        to.x,
        to.y,
        to.width,
        to.height,
      );
    put(face, plan.photo);
    put(name, plan.sign);
    return await makeFromBitmap({
      bitmap: canvas.transferToImageBitmap(),
      source: "JPEG",
      recipe,
    });
  } finally {
    face.close();
    paper.close();
  }
};
