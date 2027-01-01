import type { Bytes } from "@/tools/developer/_kit/bytes";
import {
  cleanImage,
  readOrientation,
  splitImage,
} from "@/tools/security/_kit/image-parts";

import { isSupported, writeDpi } from "../image-dpi-changer/logic";
import { makeCanvas, shrinkInSteps } from "./canvas";
import { dressPicture, type Dress } from "./dress";
import { encodePicture } from "./encode";
import { fitSize, guessScale, padJpeg } from "./fit-size";
import {
  sameFormat,
  storedAs,
  type FormatChoice,
  type SaveFormat,
  type SourceFormat,
} from "./formats";
import { decodePicture } from "./open";
import { paintPicture, posedSize } from "./paint";
import { Problem } from "./problems";
import {
  MAX_SIDE,
  planSize,
  scaleSize,
  UPRIGHT,
  wholeOf,
  type Rect,
  type Resize,
  type Size,
  type SizePlan,
  type Turn,
} from "./size-plan";

/** Everything that is to happen to a picture. */
export type Recipe = {
  turn?: Turn;
  /** Degrees, clockwise when positive. Empty corners are cut off. */
  tilt?: number;
  /** Area to keep, in pixels of the turned picture. */
  crop?: Rect;
  resize?: Resize;
  format: FormatChoice;
  /** From 1 to 100. A PNG keeps every pixel at 100 and gets fewer colors below. */
  quality: number;
  /** Lets a PNG get fewer colors also where nobody chose PNG, because the picture came in a format that becomes one. */
  fewColors?: boolean;
  /** Bytes the file may have, and has to have. */
  limit?: { most: number; least?: number; keepPixels: boolean };
  /** What is done to the look of the turned and cropped picture before it is resized. */
  dress?: Dress;
  /** Color behind see-through parts and in added borders, or nothing to leave them see-through. */
  background?: string;
  dpi?: number;
  /** Keeps the compressed picture as it was when a new file would not be smaller. */
  keepSmaller?: boolean;
  /** Keeps the compressed picture as it was when it already has the wanted format and size. */
  keepSame?: boolean;
};

export type Made = Size & {
  data: Bytes;
  format: SaveFormat;
  quality: number;
  /** The picture data was copied and only hidden details were taken out. */
  kept: boolean;
  /** The file was filled up with empty comments to reach the smallest size allowed. */
  padded: boolean;
};

/** Tells whether any pixel lets something shine through. */
const hasAlpha = ({ data }: ImageData): boolean => {
  for (let i = 3; i < data.length; i += 4) if (data[i] < 255) return true;
  return false;
};

/** Copies a file without its hidden details. Gives undefined when it can't be read, or relies on a note that turns it. */
const withoutDetails = async (
  file: Blob,
  dpi?: number,
): Promise<Bytes | undefined> => {
  try {
    const image = splitImage(new Uint8Array(await file.arrayBuffer()));
    const exif = image.parts.find(({ kind }) => kind === "exif");
    // Some programs ignore the note, so such a picture is always saved the right way up.
    if (exif && readOrientation(exif.body) !== 1) return undefined;
    const clean = cleanImage(image);
    return dpi && isSupported(clean) ? writeDpi(clean, dpi) : clean;
  } catch {
    return undefined;
  }
};

/** Follows a recipe with a picture that is already open, and closes it. */
export const makeFromBitmap = async ({
  bitmap,
  source,
  file,
  isMoving,
  recipe,
}: {
  bitmap: ImageBitmap;
  source: SourceFormat;
  /** The file it came from, unless it was put together here. */
  file?: Blob;
  /** The file has several frames. It is never kept, since only the first frame is wanted. */
  isMoving?: boolean;
  recipe: Recipe;
}): Promise<Made> => {
  const pose = { turn: recipe.turn ?? UPRIGHT, tilt: recipe.tilt ?? 0 };
  const posed = posedSize(bitmap, pose);
  const area = recipe.crop ?? wholeOf(posed);
  const plan = planSize(area, recipe.resize);
  const { size } = plan;
  if (Math.max(size.width, size.height) > MAX_SIDE)
    throw new Problem(
      `The new picture would be ${size.width} × ${size.height} pixels. No side can be longer than ${MAX_SIDE}.`,
    );

  /** Draws the picture, optionally smaller than planned, and gives its pixels. */
  const draw = (scale: number, background = recipe.background): ImageData => {
    const scaled = scale === 1 ? size : scaleSize(size, scale);
    const [across, down] = [
      scaled.width / size.width,
      scaled.height / size.height,
    ];
    const step: Pick<SizePlan, "from" | "to"> = {
      from: {
        ...plan.from,
        x: plan.from.x + area.x,
        y: plan.from.y + area.y,
      },
      to: {
        x: plan.to.x * across,
        y: plan.to.y * down,
        width: plan.to.width * across,
        height: plan.to.height * down,
      },
    };
    const picture = shrinkInSteps(
      bitmap,
      Math.max(
        step.to.width / step.from.width,
        step.to.height / step.from.height,
      ),
    );
    const { context } = makeCanvas(scaled);
    if (background) {
      context.fillStyle = background;
      context.fillRect(0, 0, scaled.width, scaled.height);
    }
    paintPicture(context, picture, bitmap, pose, step);
    return context.getImageData(0, 0, scaled.width, scaled.height);
  };

  try {
    let image = draw(1);
    const format =
      recipe.format === "same"
        ? sameFormat(source, hasAlpha(image))
        : recipe.format;
    // JPG has no see-through parts and would turn them black.
    const background =
      recipe.background ?? (format === "jpg" ? "#ffffff" : undefined);
    if (background && !recipe.background && hasAlpha(image))
      image = draw(1, background);

    const isUntouched =
      file !== undefined &&
      !isMoving &&
      !recipe.turn?.quarters &&
      !recipe.turn?.mirror &&
      !recipe.tilt &&
      size.width === bitmap.width &&
      size.height === bitmap.height &&
      plan.from.width === area.width &&
      plan.from.height === area.height &&
      storedAs(source) === format;
    /** Describes a finished file. */
    const done = (
      data: Bytes,
      pixels: Size,
      quality: number,
      more: Partial<Made> = {},
    ): Made => ({
      data,
      width: pixels.width,
      height: pixels.height,
      format,
      quality,
      kept: false,
      padded: false,
      ...more,
    });

    if (recipe.keepSame && isUntouched) {
      const original = await withoutDetails(file, recipe.dpi);
      if (original) return done(original, size, 100, { kept: true });
    }
    if (!recipe.limit) {
      let quality =
        format === "png" && recipe.format === "same" && !recipe.fewColors
          ? 100
          : recipe.quality;
      let data = await encodePicture(image, format, quality, recipe.dpi);
      if (format === "png" && quality < 100) {
        // Smooth pictures can pack better with all their colors than with a mix of a few.
        const exact = await encodePicture(image, format, 100, recipe.dpi);
        if (exact.length <= data.length) [data, quality] = [exact, 100];
      }
      if (
        recipe.keepSmaller &&
        isUntouched &&
        data.length >= file.size * 0.98
      ) {
        const original = await withoutDetails(file, recipe.dpi);
        if (original) return done(original, size, 100, { kept: true });
      }
      return done(data, size, quality);
    }

    const { most, least = 0, keepPixels } = recipe.limit;
    if (isUntouched && file.size <= most) {
      const original = await withoutDetails(file, recipe.dpi);
      if (original && original.length <= most && original.length >= least)
        return done(original, size, 100, { kept: true });
    }
    let drawn = { scale: 1, image };
    const found = await fitSize(
      async (scale, quality) => {
        if (scale !== drawn.scale)
          drawn = { scale, image: draw(scale, background) };
        return encodePicture(drawn.image, format, quality, recipe.dpi);
      },
      most,
      {
        keepPixels,
        startScale: guessScale(size.width * size.height, most),
      },
    );
    if (!found)
      throw new Problem(
        keepPixels
          ? "This picture can't get that small with all its pixels. Allow a smaller width and height, or pick a higher limit."
          : "Even a tiny version of this picture is above the limit. Pick a higher one.",
      );
    const pixels = found.scale === 1 ? size : scaleSize(size, found.scale);
    if (found.data.length < least) {
      if (format !== "jpg")
        throw new Problem(
          "This picture is below the smallest size you set, even at the best quality. Save it as JPG, which can be filled up.",
        );
      const padded = padJpeg(found.data, least);
      if (padded.length > most)
        throw new Problem(
          "The smallest and the largest size are too close together.",
        );
      return done(padded, pixels, found.quality, { padded: true });
    }
    return done(found.data, pixels, found.quality);
  } finally {
    bitmap.close();
  }
};

/** Follows a recipe and writes the new file. */
export const makePicture = async ({
  file,
  page,
  recipe,
}: {
  file: Blob;
  /** Page of a TIFF, counted from 0. */
  page?: number;
  recipe: Recipe;
}): Promise<Made> => {
  const { bitmap, format, animated } = await decodePicture(file, page);
  if (!recipe.dress)
    return makeFromBitmap({
      bitmap,
      source: format,
      file,
      isMoving: animated,
      recipe,
    });
  const { turn, tilt, crop, dress, ...rest } = recipe;
  try {
    const canvas = await dressPicture(bitmap, { turn, tilt, crop, dress });
    return await makeFromBitmap({
      bitmap: canvas.transferToImageBitmap(),
      source: format,
      recipe: rest,
    });
  } finally {
    bitmap.close();
  }
};
