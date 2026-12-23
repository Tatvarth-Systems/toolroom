import { round } from "@/lib/color";

import { svgUrl } from "../_kit/draw-svg";

export type Blend = "soft-light" | "overlay" | "multiply" | "normal";

export type NoiseSettings = {
  /** How fine the grain is, from 1 for coarse to 10 for fine. */
  fineness: number;
  /** From 0 to 100. */
  strength: number;
  colorful: boolean;
  blend: Blend;
  from: string;
  to: string;
  angle: number;
};

export const BLENDS = [
  { value: "soft-light", label: "Soft light: gentle" },
  { value: "overlay", label: "Overlay: more contrast" },
  { value: "multiply", label: "Multiply: darker, like paper" },
  { value: "normal", label: "Normal: works on black and white" },
] as const satisfies readonly { value: Blend; label: string }[];

/** Side of the repeating tile in pixels. The noise is stitched, so its edges match. */
export const TILE = 256;

/** Raises the contrast, because plain fractal noise stays close to grey. */
const GAIN = 2.4;

/** Writes the grain as a small SVG tile that the browser draws itself. */
export const noiseSvg = ({
  fineness,
  strength,
  colorful,
}: Pick<NoiseSettings, "fineness" | "strength" | "colorful">): string => {
  const shift = round((1 - GAIN) / 2, 2);
  const rows = colorful
    ? [`${GAIN} 0 0 0`, `0 ${GAIN} 0 0`, `0 0 ${GAIN} 0`]
    : Array.from({ length: 3 }, () => `${GAIN} 0 0 0`);
  const matrix = `${rows.map((row) => `${row} ${shift}`).join(" ")} 0 0 0 0 1`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE}" height="${TILE}"><filter id="n" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${round(0.1 + fineness * 0.09, 2)}" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="${matrix}"/></filter><rect width="100%" height="100%" filter="url(#n)" opacity="${round(strength / 100, 2)}"/></svg>`;
};

/** Writes the background below the grain: one color, or a gradient when the two differ. */
export const baseLayer = ({
  from,
  to,
  angle,
}: Pick<NoiseSettings, "from" | "to" | "angle">): string | undefined =>
  from === to ? undefined : `linear-gradient(${angle}deg, ${from}, ${to})`;

/** Writes the blend for each layer. Without "normal" for the gradient, it would blend with the color below as well. */
export const blendLayers = (settings: NoiseSettings): string =>
  baseLayer(settings) ? `${settings.blend}, normal` : settings.blend;

/** Writes the CSS to copy. */
export const noiseCss = (settings: NoiseSettings): string => {
  const base = baseLayer(settings);
  const grain = `url("${svgUrl(noiseSvg(settings))}")`;
  return [
    `background-color: ${settings.from};`,
    `background-image: ${base ? `${grain}, ${base}` : grain};`,
    ...(settings.blend === "normal"
      ? []
      : [`background-blend-mode: ${blendLayers(settings)};`]),
  ].join("\n");
};
