import { makeCanvas, shrinkInSteps } from "./canvas";
import { cutColors, filledArea, type ColorCut } from "./cut";
import type { FormatChoice } from "./formats";
import { makeFromBitmap, type Made } from "./make";
import { average, cutPerson, studyMatte } from "./matte";
import { decodePicture } from "./open";
import type { Matte } from "./person";
import { Problem } from "./problems";
import { paintStrokes, type Stroke } from "./strokes";

/** How the subject is told apart from the background. */
export type Cut =
  | ({ by: "color" } & ColorCut)
  | {
      by: "person";
      matte: Matte;
      /** From 0 to 100; more cuts closer to the person. */
      tight: number;
    };

/** What comes behind the subject. */
export type Backing =
  | { kind: "none" }
  | { kind: "color"; color: string }
  /** The old background out of focus, from 1 to 100. */
  | { kind: "blur"; strength: number };

/** Makes the background see-through, and blurs a copy of it when that is wanted. */
const cutBitmap = async (
  bitmap: ImageBitmap,
  cut: Cut,
  scale: number,
  blur?: number,
): Promise<{ canvas: OffscreenCanvas; blurred?: OffscreenCanvas }> => {
  const { width, height } = bitmap;
  const { canvas, context } = makeCanvas({ width, height });
  context.drawImage(bitmap, 0, 0);
  const image = context.getImageData(0, 0, width, height);
  if (cut.by === "color") {
    cutColors(image.data, image, cut, scale);
    context.putImageData(image, 0, 0);
    return { canvas };
  }
  const size = { width: cut.matte.width, height: cut.matte.height };
  const small = makeCanvas(size);
  small.context.drawImage(
    shrinkInSteps(bitmap, size.width / width),
    0,
    0,
    size.width,
    size.height,
  );
  const guide = studyMatte(
    small.context.getImageData(0, 0, size.width, size.height).data,
    new Uint8Array(await cut.matte.data.arrayBuffer()),
    size,
  );
  cutPerson(image.data, image, guide, cut.tight);
  context.putImageData(image, 0, 0);
  if (!blur) return { canvas };
  const radius = Math.max(1, Math.round((blur / 100) * 28));
  const soft = guide.back.map((channel) =>
    average(average(channel, size, radius), size, radius),
  );
  const behind = new ImageData(size.width, size.height);
  for (let i = 0; i < soft[0].length; i += 1)
    behind.data.set([soft[0][i], soft[1][i], soft[2][i], 255], i * 4);
  small.context.putImageData(behind, 0, 0);
  return { canvas, blurred: small.canvas };
};

/** Cuts out the version for the screen. */
export const lookAtCut = async ({
  picture,
  cut,
  scale,
  blur,
}: {
  picture: ImageBitmap;
  cut: Cut;
  scale: number;
  blur?: number;
}): Promise<{ front: ImageBitmap; behind?: ImageBitmap }> => {
  const { canvas, blurred } = await cutBitmap(picture, cut, scale, blur);
  picture.close();
  return {
    front: canvas.transferToImageBitmap(),
    ...(blurred && { behind: blurred.transferToImageBitmap() }),
  };
};

/** Cuts out the picture in its full size and writes the file. */
export const saveCut = async ({
  file,
  page,
  cut,
  strokes,
  backing,
  isTrimmed,
  format,
  quality,
}: {
  file: Blob;
  page?: number;
  cut: Cut;
  strokes: readonly Stroke[];
  backing: Backing;
  /** Takes empty edges off. */
  isTrimmed: boolean;
  format: FormatChoice;
  quality: number;
}): Promise<Made> => {
  const { bitmap, format: source } = await decodePicture(file, page);
  try {
    const { canvas, blurred } = await cutBitmap(
      bitmap,
      cut,
      1,
      backing.kind === "blur" ? backing.strength : undefined,
    );
    const context = canvas.getContext("2d")!;
    paintStrokes(context, bitmap, strokes, 1);
    const crop = isTrimmed
      ? filledArea(
          context.getImageData(0, 0, canvas.width, canvas.height).data,
          canvas,
        )
      : undefined;
    if (isTrimmed && !crop)
      throw new Problem(
        "Nothing is left of this picture. Use a lower tolerance, or bring parts back with the brush.",
      );
    if (blurred) {
      context.globalCompositeOperation = "destination-over";
      context.imageSmoothingQuality = "high";
      context.drawImage(blurred, 0, 0, canvas.width, canvas.height);
    }
    return await makeFromBitmap({
      bitmap: canvas.transferToImageBitmap(),
      source,
      recipe: {
        crop,
        format,
        quality,
        ...(backing.kind === "color" && { background: backing.color }),
      },
    });
  } finally {
    bitmap.close();
  }
};
