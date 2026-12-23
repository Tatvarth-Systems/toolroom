import { parseColor, round } from "@/lib/color";

/** Writes a length in pixels, with a bare 0 for nothing. */
export const px = (value: number): string => {
  const short = round(value, 2);
  return short ? `${short}px` : "0";
};

/** Writes a HEX color with an opacity in percent, or the color itself when it is solid. */
export const fade = (hex: string, percent: number): string => {
  const color = parseColor(hex);
  if (!color || percent >= 100) return hex;
  const channels = [color.r, color.g, color.b].map((v) => Math.round(v * 255));
  return `rgb(${channels.join(" ")} / ${round(percent, 1)}%)`;
};

/** Writes a property whose value is a list: on one line when there is one entry, on several otherwise. */
export const listProperty = (
  name: string,
  entries: readonly string[],
): string =>
  entries.length > 1
    ? `${name}:\n  ${entries.join(",\n  ")};`
    : `${name}: ${entries[0] ?? "none"};`;

/** Gray squares that stand for see-through parts of a picture. */
export const CHECKERBOARD =
  "repeating-conic-gradient(#d4d4d8 0 25%, #ffffff 0 50%) 0 0 / 16px 16px";
