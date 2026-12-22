import {
  contrastRatio,
  fromOklch,
  parseColor,
  toHex,
  toOklch,
} from "@/lib/color";

export type Requirement = {
  level: "AA" | "AAA";
  what: string;
  detail: string;
  minimum: number;
};

/** The contrast minimums of WCAG 2.2, success criteria 1.4.3, 1.4.6 and 1.4.11. */
export const REQUIREMENTS: readonly Requirement[] = [
  {
    level: "AA",
    what: "Normal text",
    detail: "Body copy, labels, links",
    minimum: 4.5,
  },
  {
    level: "AA",
    what: "Large text",
    detail: "From 24px, or 18.66px bold",
    minimum: 3,
  },
  {
    level: "AA",
    what: "Icons and controls",
    detail: "Input borders, icons, focus rings",
    minimum: 3,
  },
  {
    level: "AAA",
    what: "Normal text",
    detail: "The stricter level",
    minimum: 7,
  },
  {
    level: "AAA",
    what: "Large text",
    detail: "The stricter level",
    minimum: 4.5,
  },
];

/** Returns the contrast ratio of two HEX colors, or 1 when one of them can't be read. */
export const ratioOf = (first: string, second: string): number => {
  const [a, b] = [parseColor(first), parseColor(second)];
  return a && b ? contrastRatio(a, b) : 1;
};

/** Lightness is searched in steps this small, which is finer than HEX can show. */
const STEP = 0.002;

/** Finds the closest lighter or darker version of a color that reaches a ratio, keeping its hue. */
export const nearestPassing = (
  change: string,
  against: string,
  minimum: number,
): string | undefined => {
  const color = parseColor(change);
  if (!color) return undefined;
  if (ratioOf(change, against) >= minimum) return change;
  const { l, c, h } = toOklch(color);
  for (let shift = STEP; shift <= 1; shift += STEP) {
    const passing = [l - shift, l + shift]
      .filter((next) => next >= -STEP && next <= 1 + STEP)
      // Checked after rounding to HEX, since that is the color people will copy.
      .map((next) => toHex(fromOklch({ l: next, c, h })))
      .find((hex) => ratioOf(hex, against) >= minimum);
    if (passing) return passing;
  }
  return undefined;
};
