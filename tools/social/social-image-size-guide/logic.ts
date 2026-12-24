import { formatBytes } from "@/tools/data/_table/format";
import type { Size } from "@/tools/image/_kit/size-plan";

import { fitTo, type ImageSize } from "../_kit/image-sizes";

export type Verdict = { level: "good" | "advice" | "problem"; text: string };

/** Tells what happens to a picture when it is used at a size. */
export const judge = (
  picture: Size & { bytes: number },
  size: ImageSize,
): Verdict => {
  const { cut, edges, scale } = fitTo(picture, size);
  const isExact =
    picture.width === size.width && picture.height === size.height;
  const parts = [
    cut &&
      `loses ${Math.max(1, Math.round(cut * 100))}% at the ${edges === "left and right" ? "left and right" : "top and bottom"}`,
    // A few percent can't be seen.
    scale > 1.05 && `has to be enlarged ${scale.toFixed(1)} times`,
    size.most &&
      picture.bytes > size.most &&
      `the file is larger than ${formatBytes(size.most)}`,
  ].filter((part) => typeof part === "string");
  if (!parts.length)
    return {
      level: "good",
      text: isExact ? "Has exactly this size" : "Fits without cropping",
    };
  const text = parts.join(", ");
  return {
    level: cut > 0.35 || scale > 1.5 ? "problem" : "advice",
    text: text[0].toUpperCase() + text.slice(1),
  };
};
