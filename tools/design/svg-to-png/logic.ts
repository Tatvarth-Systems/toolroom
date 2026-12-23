import { round } from "@/lib/color";

import { MAX_SIDE, readSide } from "../_kit/sides";
import type { SvgSize } from "../_kit/svg";

/** Works out the other side, so that nothing gets stretched. */
export const fitSide = (
  original: SvgSize,
  side: "width" | "height",
  value: number,
): SvgSize => {
  const ratio = original.width / original.height;
  return side === "width"
    ? { width: value, height: Math.max(1, Math.round(value / ratio)) }
    : { width: Math.max(1, Math.round(value * ratio)), height: value };
};

/** Reads what was typed for one side and returns both, or nothing when a side is unusable. */
export const readSize = (
  original: SvgSize,
  side: "width" | "height",
  text: string,
): SvgSize | undefined => {
  const value = readSide(text);
  const size = value && fitSide(original, side, value);
  return size && Math.max(size.width, size.height) <= MAX_SIDE
    ? size
    : undefined;
};

/** Returns the size multiplied by a factor, in whole pixels. */
export const times = ({ width, height }: SvgSize, factor: number): SvgSize => ({
  width: Math.max(1, Math.round(width * factor)),
  height: Math.max(1, Math.round(height * factor)),
});

/** Suggests a size to start with: four times the original, or less when that would be too large. */
export const startSize = (original: SvgSize): SvgSize =>
  times(
    original,
    Math.min(4, MAX_SIDE / Math.max(original.width, original.height)),
  );

/** Names a file by the convention apps use for sharper screens, e.g. "logo@2x.png". */
export const scaleName = (
  name: string,
  factor: number,
  ending: string,
): string => `${name}${factor === 1 ? "" : `@${factor}x`}.${ending}`;

/** Writes a size, rounded for reading. */
export const sizeText = ({ width, height }: SvgSize): string =>
  `${round(width, 1)} × ${round(height, 1)}`;
