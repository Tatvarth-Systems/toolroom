import { round } from "@/lib/color";

import { svgUrl } from "../_kit/draw-svg";
import { mix } from "../_kit/shade";

export type Edge = "smooth" | "peaks" | "steps";

export type WaveSettings = {
  edge: Edge;
  /** Height of the picture in pixels, for a width of 1440. */
  height: number;
  layers: number;
  /** Number of hills in each layer. */
  hills: number;
  /** From 0 (almost flat) to 100. */
  wildness: number;
  /** Color of the layer at the back. */
  back: string;
  /** Color of the layer at the front. */
  front: string;
  /** Hangs the wave from the top instead. */
  flipped: boolean;
  /** Picks one of many random shapes. */
  seed: number;
};

export const WIDTH = 1440;

/** Returns a random generator that always gives the same numbers for the same seed. */
const seeded = (seed: number) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
};

/** Returns the heights of one edge. Highs and lows take turns, and both ends match so that copies fit side by side. */
const edgeHeights = (
  { hills, wildness, height }: WaveSettings,
  top: number,
  room: number,
  random: () => number,
): number[] => {
  const swing = room * (0.1 + (wildness / 100) * 0.9);
  const middle = top + room / 2;
  const count = hills * 2;
  const heights = Array.from({ length: count }, (_, index) => {
    const reach = (0.35 + random() * 0.65) * (swing / 2);
    return Math.min(height, middle + (index % 2 ? -reach : reach));
  });
  return [...heights, heights[0]];
};

/** Draws one filled layer. */
const layerPath = (
  heights: readonly number[],
  { edge, height, flipped }: WaveSettings,
): string => {
  const step = WIDTH / (heights.length - 1);
  /** Turns the picture upside down when wanted. */
  const y = (value: number) => round(flipped ? height - value : value, 1);
  const line = heights
    .slice(1)
    .map((value, index) => {
      const [from, to] = [index * step, (index + 1) * step].map((x) =>
        round(x, 1),
      );
      if (edge === "peaks") return `L${to} ${y(value)}`;
      if (edge === "steps") return `H${to}V${y(value)}`;
      const middle = round((from + to) / 2, 1);
      return `C${middle} ${y(heights[index])} ${middle} ${y(value)} ${to} ${y(value)}`;
    })
    .join("");
  return `M0 ${y(heights[0])}${line}V${y(height)}H0z`;
};

/** Draws the wave as an SVG file that stretches to any width. */
export const waveSvg = (settings: WaveSettings): string => {
  const { height, layers, back, front, seed } = settings;
  const random = seeded(seed);
  // Each layer gets its own band, so the front never covers the back completely.
  const band = height / (layers + 1);
  const paths = Array.from({ length: layers }, (_, index) => {
    const heights = edgeHeights(settings, index * band, band * 2, random);
    const color = layers > 1 ? mix(back, front, index / (layers - 1)) : front;
    return `  <path d="${layerPath(heights, settings)}" fill="${color}"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${height}" preserveAspectRatio="none">
${paths.join("\n")}
</svg>
`;
};

/** Writes CSS that puts the wave at the edge of a section. */
export const waveCss = (settings: WaveSettings): string =>
  `background-image: url("${svgUrl(waveSvg(settings))}");
background-position: ${settings.flipped ? "top" : "bottom"};
background-size: 100% ${settings.height}px;
background-repeat: no-repeat;`;
