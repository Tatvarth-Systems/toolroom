import { readLimit } from "../compress-image-to-size/logic";
import type { Recipe } from "./make";
import type { Rect } from "./size-plan";

/** What a form wants of a file: pixels, and KB where it sets limits. */
export type Target = {
  width: number;
  height: number;
  least?: number;
  most?: number;
  dpi?: number;
};

/** Largest file when only the smallest one is known, in KB. */
export const ROOMY = 10_000;

/** Turns what a form wants into a recipe for a JPG of exactly that size. */
export const recipeFor = (
  { width, height, least, most, dpi }: Target,
  crop: Rect,
  /** Keeps all of the marked area and fills up with white. */
  isPadded = false,
): Recipe => {
  const limit = readLimit(String(most ?? ROOMY), String(least ?? ""), "KB");
  return {
    crop,
    dpi,
    format: "jpg",
    quality: 92,
    background: "#ffffff",
    resize: {
      by: "box",
      width,
      height,
      fit: isPadded ? "pad" : "fill",
      enlarge: true,
    },
    ...((least || most) &&
      limit.most && {
        limit: { most: limit.most, least: limit.least, keepPixels: true },
      }),
  };
};

/** Writes the allowed file size as text. */
export const sizeText = ({ least, most }: Target): string => {
  if (least && most) return `${least} to ${most} KB`;
  if (most) return `up to ${most} KB`;
  return least ? `at least ${least} KB` : "";
};
