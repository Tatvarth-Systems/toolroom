import type { Recipe } from "@/tools/image/_kit/make";
import type { Rect, Size } from "@/tools/image/_kit/size-plan";

import type { ImageSize } from "../_kit/image-sizes";

/** Place in a picture, from 0 to 1 in each direction. */
export type Spot = { x: number; y: number };

/** Formats that every platform here accepts. */
export type PostFormat = "jpg" | "png";

/** Keeps a number between two others. */
const clamp = (value: number, least: number, most: number): number =>
  Math.min(most, Math.max(least, value));

/** Finds the largest area of a shape that has a spot as close to its middle as the edges allow. */
export const cropAround = (
  picture: Size,
  { width, height }: Size,
  spot: Spot,
): Rect => {
  const scale = Math.min(picture.width / width, picture.height / height);
  const [wide, high] = [
    clamp(Math.round(width * scale), 1, picture.width),
    clamp(Math.round(height * scale), 1, picture.height),
  ];
  return {
    x: Math.round(
      clamp(spot.x * picture.width - wide / 2, 0, picture.width - wide),
    ),
    y: Math.round(
      clamp(spot.y * picture.height - high / 2, 0, picture.height - high),
    ),
    width: wide,
    height: high,
  };
};

/** Blurred edges that bring a whole picture to the shape of a size. */
export const wholeDress = ({ width, height }: Size) => ({
  backdrop: {
    ratio: width / height,
    space: 0,
    round: 0,
    fill: { kind: "blur" as const, strength: 50, dark: 10 },
  },
});

/** Describes how the file for one size is made. */
export const recipeFor = (
  size: ImageSize,
  /** Area to use, or nothing to keep the whole picture on blurred edges. */
  crop: Rect | undefined,
  format: PostFormat,
): Recipe => ({
  ...(crop ? { crop } : { dress: wholeDress(size) }),
  resize: {
    by: "box",
    width: size.width,
    height: size.height,
    // The shape already fits, so nothing is distorted by more than a pixel.
    fit: "stretch",
    enlarge: true,
  },
  format,
  quality: format === "png" ? 100 : 92,
});

/** Adds the largest file size to a recipe. That takes several tries, so it is only for files that came out too large. */
export const withLimit = (recipe: Recipe, most: number): Recipe => ({
  ...recipe,
  limit: { most, keepPixels: true },
});
