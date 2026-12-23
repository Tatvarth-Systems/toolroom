import {
  fromOklch,
  oklabToRgb,
  parseColor,
  toHex,
  toOklab,
  toOklch,
} from "@/lib/color";

/** Makes a HEX color lighter or darker without changing its hue. The amount runs from -1 to 1. */
export const shade = (hex: string, by: number): string => {
  const base = toOklch(parseColor(hex)!);
  return toHex(fromOklch({ ...base, l: base.l + by }));
};

/** Mixes two HEX colors evenly for the eye. 0 gives the first one, 1 the second. */
export const mix = (from: string, to: string, part: number): string => {
  if (from === to) return from;
  const a = toOklab(parseColor(from)!);
  const b = toOklab(parseColor(to)!);
  const [red, green, blue] = oklabToRgb([
    a[0] + (b[0] - a[0]) * part,
    a[1] + (b[1] - a[1]) * part,
    a[2] + (b[2] - a[2]) * part,
  ]);
  return toHex({ r: red, g: green, b: blue, alpha: 1 });
};
