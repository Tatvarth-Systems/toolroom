import { averageCells } from "@/tools/security/_kit/cover";

import type { Size } from "./size-plan";
import { blur } from "./tone";

export type EffectKind =
  | "sketch"
  | "poster"
  | "halftone"
  | "duotone"
  | "pixels"
  | "dither"
  | "glitch"
  | "glow";

/** An effect that redraws a whole photo. */
export type Effect = {
  kind: EffectKind;
  /** From 1 to 100: how coarse it is. */
  size: number;
  /** From 0 to 100: how much of it is laid over the photo. */
  strength: number;
  /** Colors for dark and light parts, where an effect has only two. */
  dark: string;
  light: string;
  /** A choice that some effects offer, such as keeping the colors. */
  extra: boolean;
};

/** What an effect is called and which settings it has. */
export type EffectInfo = {
  kind: EffectKind;
  name: string;
  size?: string;
  extra?: string;
  hasInks?: boolean;
  start: Partial<Effect>;
};

const BASE: Omit<Effect, "kind"> = {
  size: 30,
  strength: 100,
  dark: "#111827",
  light: "#ffffff",
  extra: false,
};

export const EFFECTS: readonly EffectInfo[] = [
  {
    kind: "sketch",
    name: "Pencil sketch",
    size: "Softness",
    extra: "In color",
    start: { size: 25 },
  },
  {
    kind: "poster",
    name: "Cartoon",
    size: "Smoothness",
    extra: "Outlines",
    start: { size: 30, extra: true },
  },
  {
    kind: "halftone",
    name: "Halftone",
    size: "Dots",
    extra: "Keep the colors",
    hasInks: true,
    start: { size: 25 },
  },
  {
    kind: "duotone",
    name: "Duotone",
    hasInks: true,
    start: { dark: "#4c1d95", light: "#fde68a" },
  },
  { kind: "pixels", name: "Pixel art", size: "Squares", start: { size: 30 } },
  {
    kind: "dither",
    name: "Retro screen",
    size: "Dots",
    hasInks: true,
    start: { size: 12, dark: "#0f380f", light: "#9bbc0f" },
  },
  {
    kind: "glitch",
    name: "Glitch",
    size: "Shift",
    extra: "Screen lines",
    start: { size: 30, extra: true },
  },
  {
    kind: "glow",
    name: "Dreamy glow",
    size: "Reach",
    start: { size: 40, strength: 70 },
  },
];

/** Gives an effect with the settings it starts with. */
export const startEffect = ({ kind, start }: EffectInfo): Effect => ({
  kind,
  ...BASE,
  ...start,
});

/** Reads a color such as #ff8800. */
const readColor = (hex: string): [number, number, number] => {
  const value = Number.parseInt(hex.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
};

/** Gives how light each dot is. */
const grayOf = (data: Uint8ClampedArray): Uint8ClampedArray => {
  const gray = new Uint8ClampedArray(data.length / 4);
  for (let i = 0; i < gray.length; i += 1)
    gray[i] =
      data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114;
  return gray;
};

/** Takes one color channel out. */
const channelOf = (data: Uint8ClampedArray, c: number): Uint8ClampedArray => {
  const channel = new Uint8ClampedArray(data.length / 4);
  for (let i = 0; i < channel.length; i += 1) channel[i] = data[i * 4 + c];
  return channel;
};

/** Blurs softly, by blurring twice. */
const soften = (
  source: Uint8ClampedArray,
  size: Size,
  radius: number,
): Uint8ClampedArray => blur(blur(source, size, radius), size, radius);

/** Counts how many cells of a size fit. It depends on the shape only, so that previews have as many. */
const gridOf = ({ width, height }: Size, cell: number) => ({
  columns: Math.max(1, Math.round(width / cell)),
  rows: Math.max(1, Math.round(height / cell)),
});

type Painter = (
  data: Uint8ClampedArray,
  size: Size,
  effect: Effect,
  /** One percent of the shorter side, in pixels. */
  unit: number,
) => void;

/** Leaves only the lines, like a pencil does. */
const sketch: Painter = (data, size, effect, unit) => {
  const radius = Math.max(1, Math.round((effect.size / 100) * 4 * unit));
  const gray = grayOf(data);
  for (let c = 0; c < 3; c += 1) {
    if (c && !effect.extra) break;
    const own = effect.extra ? channelOf(data, c) : gray;
    const soft = soften(own, size, radius);
    for (let i = 0; i < own.length; i += 1) {
      const line = Math.min(1, own[i] / Math.max(1, soft[i]));
      // The power makes thin lines darker.
      const value = 255 * line ** 2.4;
      if (effect.extra)
        // Some of the color stays under the lines.
        data[i * 4 + c] = value * (0.55 + (0.45 * soft[i]) / 255);
      else data.fill(value, i * 4, i * 4 + 3);
    }
  }
};

/** Reduces a photo to smooth areas with few shades, and draws around them. */
const poster: Painter = (data, size, effect, unit) => {
  const radius = Math.max(1, Math.round((effect.size / 100) * 1.6 * unit));
  const STEPS = 5;
  const gray = soften(grayOf(data), size, Math.max(1, Math.round(unit * 0.2)));
  const channels = [0, 1, 2].map((c) =>
    soften(channelOf(data, c), size, radius),
  );
  const reach = Math.max(1, Math.round(unit * 0.25));
  const { width, height } = size;
  for (let y = 0; y < height; y += 1)
    for (let x = 0; x < width; x += 1) {
      const i = y * width + x;
      const light =
        channels[0][i] * 0.299 +
        channels[1][i] * 0.587 +
        channels[2][i] * 0.114;
      const step = (Math.round((light / 255) * STEPS) / STEPS) * 255;
      let ink = 0;
      if (effect.extra) {
        const across =
          gray[y * width + Math.min(width - 1, x + reach)] -
          gray[y * width + Math.max(0, x - reach)];
        const down =
          gray[Math.min(height - 1, y + reach) * width + x] -
          gray[Math.max(0, y - reach) * width + x];
        ink = Math.min(1, Math.max(0, (Math.hypot(across, down) - 22) / 30));
      }
      for (let c = 0; c < 3; c += 1) {
        // The step sets how light it is; the difference to gray keeps the color, a little stronger.
        const color = step + (channels[c][i] - light) * 1.35;
        data[i * 4 + c] = color * (1 - ink * 0.85);
      }
    }
};

/** Prints a photo with dots of different size, like a newspaper. */
const halftone: Painter = (data, size, effect, unit) => {
  const { width, height } = size;
  const cell = Math.max(3, (0.4 + (effect.size / 100) * 5) * unit);
  const radius = Math.max(1, Math.round(cell / 3));
  const channels = [0, 1, 2].map((c) =>
    soften(channelOf(data, c), size, radius),
  );
  const [dark, light] = [readColor(effect.dark), readColor(effect.light)];
  const turn = Math.SQRT1_2;
  for (let y = 0; y < height; y += 1)
    for (let x = 0; x < width; x += 1) {
      // The rows of dots run at 45 degrees, where the eye notices them least.
      const u = (Math.floor(((x + y) * turn) / cell) + 0.5) * cell;
      const v = (Math.floor(((y - x) * turn) / cell) + 0.5) * cell;
      const [cx, cy] = [(u - v) * turn, (u + v) * turn];
      const at =
        Math.min(height - 1, Math.max(0, Math.round(cy))) * width +
        Math.min(width - 1, Math.max(0, Math.round(cx)));
      const [r, g, b] = channels.map((channel) => channel[at]);
      const shade = 1 - (r * 0.299 + g * 0.587 + b * 0.114) / 255;
      const dot = cell * turn * shade ** 0.62;
      const ink = Math.min(
        1,
        Math.max(0, dot - Math.hypot(x - cx, y - cy) + 0.5),
      );
      const own = effect.extra ? [r * 0.85, g * 0.85, b * 0.85] : dark;
      const i = (y * width + x) * 4;
      for (let c = 0; c < 3; c += 1)
        data[i + c] = light[c] + (own[c] - light[c]) * ink;
    }
};

/** Swaps dark and light for two colors. */
const duotone: Painter = (data, _, effect) => {
  const [dark, light] = [readColor(effect.dark), readColor(effect.light)];
  const gray = grayOf(data);
  for (let i = 0; i < gray.length; i += 1) {
    // A little more contrast keeps the picture from looking flat.
    const value = Math.min(1, Math.max(0, (gray[i] / 255 - 0.5) * 1.2 + 0.5));
    for (let c = 0; c < 3; c += 1)
      data[i * 4 + c] = dark[c] + (light[c] - dark[c]) * value;
  }
};

/** Builds the photo from large squares. */
const pixels: Painter = (data, size, effect, unit) => {
  const { width, height } = size;
  const cell = Math.max(1, (0.5 + (effect.size / 100) * 7) * unit);
  const { columns, rows } = gridOf(size, cell);
  const cells = averageCells(data, width, height, columns, rows);
  for (let y = 0; y < height; y += 1) {
    const row = Math.floor((y * rows) / height) * columns;
    for (let x = 0; x < width; x += 1) {
      const from = (row + Math.floor((x * columns) / width)) * 4;
      for (let c = 0; c < 3; c += 1)
        // Fewer shades give the look of an old game.
        data[(y * width + x) * 4 + c] = Math.round(cells[from + c] / 17) * 17;
    }
  }
};

/** Order in which the 16 dots of a small square light up. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Shows a photo with two colors only, like an old handheld. */
const dither: Painter = (data, size, effect, unit) => {
  const { width, height } = size;
  const cell = Math.max(1, (0.25 + (effect.size / 100) * 2) * unit);
  const { columns, rows } = gridOf(size, cell);
  const cells = averageCells(data, width, height, columns, rows);
  const [dark, light] = [readColor(effect.dark), readColor(effect.light)];
  for (let y = 0; y < height; y += 1) {
    const row = Math.floor((y * rows) / height);
    for (let x = 0; x < width; x += 1) {
      const column = Math.floor((x * columns) / width);
      const at = (row * columns + column) * 4;
      const gray =
        cells[at] * 0.299 + cells[at + 1] * 0.587 + cells[at + 2] * 0.114;
      const limit = (BAYER[(row % 4) * 4 + (column % 4)] + 0.5) / 16;
      const color = gray / 255 > limit ? light : dark;
      for (let c = 0; c < 3; c += 1) data[(y * width + x) * 4 + c] = color[c];
    }
  }
};

/** Gives a number from 0 to 1 that looks random but is always the same. */
const chance = (seed: number): number => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};

/** Tears the photo into bands and pulls its colors apart, like a broken video. */
const glitch: Painter = (data, size, effect, unit) => {
  const { width, height } = size;
  const source = data.slice();
  const shift = (effect.size / 100) * 9 * unit;
  const BANDS = 48;
  for (let y = 0; y < height; y += 1) {
    const band = Math.floor((y * BANDS) / height);
    // Most bands stay where they are, a few jump far.
    const jump =
      chance(band) > 0.78 ? (chance(band + 100) - 0.5) * 4 * shift : 0;
    const line = effect.extra && Math.floor(y / Math.max(1, unit * 0.35)) % 2;
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4;
      for (let c = 0; c < 3; c += 1) {
        const from = Math.round(x + jump + (c - 1) * shift * 0.4);
        const inside = Math.min(width - 1, Math.max(0, from));
        const value = source[(y * width + inside) * 4 + c];
        data[i + c] = line ? value * 0.78 : value;
      }
    }
  }
};

/** Lets the light parts shine over their edges. */
const glow: Painter = (data, size, effect, unit) => {
  const radius = Math.max(1, Math.round((effect.size / 100) * 7 * unit));
  for (let c = 0; c < 3; c += 1) {
    const own = channelOf(data, c);
    const soft = soften(own, size, radius);
    for (let i = 0; i < own.length; i += 1) {
      const light = (soft[i] / 255) ** 1.5;
      data[i * 4 + c] = 255 - (255 - own[i]) * (1 - light * 0.75);
    }
  }
};

const PAINTERS: Record<EffectKind, Painter> = {
  sketch,
  poster,
  halftone,
  duotone,
  pixels,
  dither,
  glitch,
  glow,
};

/** Redraws pixels in place. See-through parts stay see-through. */
export const applyEffect = (
  data: Uint8ClampedArray,
  { width, height }: Size,
  effect: Effect,
): void => {
  const before = effect.strength < 100 ? data.slice() : undefined;
  const size = { width, height };
  PAINTERS[effect.kind](data, size, effect, Math.min(width, height) / 100);
  if (!before) return;
  const share = effect.strength / 100;
  for (let i = 0; i < data.length; i += 1)
    if (i % 4 < 3) data[i] = before[i] + (data[i] - before[i]) * share;
};
