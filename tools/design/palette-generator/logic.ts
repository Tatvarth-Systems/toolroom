import {
  clamp,
  fromOklch,
  normalizeHue,
  parseColor,
  toHex,
  toOklch,
} from "@/lib/color";

/** How far a swatch sits from the base color: turn in degrees, change in lightness, share of the chroma. */
type Offset = { turn?: number; lighter?: number; chroma?: number };

/** Each harmony as five offsets. The one without any change is the base color itself. */
const HARMONIES = {
  analogous: [{ turn: -50 }, { turn: -25 }, {}, { turn: 25 }, { turn: 50 }],
  complementary: [
    { lighter: -0.2, chroma: 0.8 },
    {},
    { lighter: 0.25, chroma: 0.45 },
    { turn: 180, lighter: 0.2, chroma: 0.55 },
    { turn: 180 },
  ],
  split: [
    { lighter: -0.2, chroma: 0.8 },
    {},
    { lighter: 0.25, chroma: 0.4 },
    { turn: 150 },
    { turn: 210 },
  ],
  triadic: [
    { lighter: -0.2, chroma: 0.8 },
    {},
    { turn: 120 },
    { turn: 240 },
    { turn: 240, lighter: 0.25, chroma: 0.4 },
  ],
  square: [
    {},
    { turn: 90 },
    { turn: 180 },
    { turn: 270 },
    { lighter: -0.25, chroma: 0.6 },
  ],
  single: [
    { lighter: -0.28, chroma: 0.7 },
    { lighter: -0.14, chroma: 0.9 },
    {},
    { lighter: 0.15, chroma: 0.7 },
    { lighter: 0.28, chroma: 0.35 },
  ],
} as const satisfies Record<string, readonly Offset[]>;

export type Harmony = keyof typeof HARMONIES;

export const HARMONY_OPTIONS = [
  { value: "analogous", label: "Analogous: neighbours, calm" },
  { value: "complementary", label: "Complementary: opposites, strong" },
  { value: "split", label: "Split complementary: softer contrast" },
  { value: "triadic", label: "Triadic: three even steps, lively" },
  { value: "square", label: "Square: four even steps, colorful" },
  { value: "single", label: "Single hue: light to dark" },
] as const satisfies readonly { value: Harmony; label: string }[];

/** Lightness that a swatch may not go beyond, so none of them turns into black or white. */
const DARKEST = 0.2;
const LIGHTEST = 0.96;

/** Builds a palette of five colors around a base color. */
export const buildPalette = (base: string, harmony: Harmony): string[] => {
  const color = parseColor(base);
  if (!color) return [];
  const { l, c, h } = toOklch(color);
  return HARMONIES[harmony].map((offset: Offset) => {
    // The base itself is passed through, so rounding can't change a brand color.
    if (!Object.keys(offset).length) return toHex(color);
    const { turn = 0, lighter = 0, chroma = 1 } = offset;
    return toHex(
      fromOklch({
        l: lighter ? clamp(l + lighter, DARKEST, LIGHTEST) : l,
        c: c * chroma,
        h: normalizeHue(h + turn),
      }),
    );
  });
};

/** Picks a pleasant base color from three numbers between 0 and 1. */
export const baseFrom = (x: number, y: number, z: number): string =>
  toHex(fromOklch({ l: 0.5 + x * 0.22, c: 0.09 + y * 0.11, h: z * 360 }));

/** Uses new colors except where the visitor locked the old one. */
export const keepLocked = (
  current: readonly string[],
  next: readonly string[],
  locked: ReadonlySet<number>,
): string[] =>
  next.map((color, index) =>
    locked.has(index) ? (current[index] ?? color) : color,
  );

export const PREFIX = "colors=";

/** Writes a palette for the page address, after the "#". */
export const writePalette = (colors: readonly string[]): string =>
  PREFIX + colors.map((color) => color.slice(1)).join("-");

/** Reads a palette from the page address, or undefined when it isn't one. */
export const readPalette = (hash: string): string[] | undefined => {
  const parts = hash.slice(PREFIX.length).split("-");
  return hash.startsWith(PREFIX) &&
    parts.length === 5 &&
    parts.every((part) => /^[\da-f]{6}$/i.test(part))
    ? parts.map((part) => `#${part.toLowerCase()}`)
    : undefined;
};
