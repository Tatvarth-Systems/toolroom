import { oklabToRgb, parseColor, round, toHex, toOklab } from "@/lib/color";

import { fade, listProperty, px } from "../_kit/css";

export type TextLayer = {
  x: number;
  y: number;
  blur: number;
  color: string;
  /** From 0 to 100. */
  opacity: number;
};

export type Glow = { size: number; strength: number; color: string };
export type Depth = {
  length: number;
  /** Direction in degrees: 0 is to the right, 90 is down. */
  angle: number;
  color: string;
  /** Color at the far end. */
  end: string;
};
export type Outline = { width: number; color: string };

export const MAX_LAYERS = 6;

/** Mixes two HEX colors evenly for the eye. */
const mix = (from: string, to: string, part: number): string => {
  if (from === to) return from;
  const a = toOklab(parseColor(from)!);
  const b = toOklab(parseColor(to)!);
  const [r, g, blue] = oklabToRgb([
    a[0] + (b[0] - a[0]) * part,
    a[1] + (b[1] - a[1]) * part,
    a[2] + (b[2] - a[2]) * part,
  ]);
  return toHex({ r, g, b: blue, alpha: 1 });
};

/** Builds a glow from a tight, a middle and a wide layer. */
export const glowLayers = ({ size, strength, color }: Glow): TextLayer[] =>
  [0.2, 0.5, 1].map((part) => ({
    x: 0,
    y: 0,
    blur: round(size * part, 1),
    color,
    opacity: strength,
  }));

/** Builds a solid side by stacking one copy per pixel. */
export const depthLayers = ({
  length,
  angle,
  color,
  end,
}: Depth): TextLayer[] =>
  Array.from({ length }, (_, index) => ({
    x: round(Math.cos((angle * Math.PI) / 180) * (index + 1), 2),
    y: round(Math.sin((angle * Math.PI) / 180) * (index + 1), 2),
    blur: 0,
    color: mix(color, end, length > 1 ? index / (length - 1) : 0),
    opacity: 100,
  }));

/** Builds an outline from copies placed in a circle, more of them for a wider line. */
export const outlineLayers = ({ width, color }: Outline): TextLayer[] => {
  const count = Math.max(8, Math.ceil(width * 4) * 2);
  return Array.from({ length: count }, (_, index) => {
    const turn = (index / count) * 2 * Math.PI;
    return {
      x: round(Math.cos(turn) * width, 2),
      y: round(Math.sin(turn) * width, 2),
      blur: 0,
      color,
      opacity: 100,
    };
  });
};

/** Writes one layer the way text-shadow expects it. */
const layerValue = ({ x, y, blur, color, opacity }: TextLayer): string =>
  [px(x), px(y), blur !== 0 && px(blur), fade(color, opacity)]
    .filter(Boolean)
    .join(" ");

/** Writes all layers as one value, for the preview. */
export const textShadowValue = (layers: readonly TextLayer[]): string =>
  layers.map(layerValue).join(", ") || "none";

/** Writes the CSS to copy. */
export const textShadowCss = (
  color: string,
  layers: readonly TextLayer[],
): string =>
  `color: ${color};\n${listProperty("text-shadow", layers.map(layerValue))}`;
