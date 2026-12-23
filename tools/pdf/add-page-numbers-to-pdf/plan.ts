import type { Size } from "../_kit/paper";
import type { Look, Mark } from "../_marks/marks";
import { mirrorSpot, placeInSpot, type Spot } from "../_marks/slots";

export const STYLES = [
  { value: "1", label: "1, 2, 3" },
  { value: "01", label: "01, 02, 03" },
  { value: "i", label: "i, ii, iii" },
  { value: "I", label: "I, II, III" },
  { value: "a", label: "a, b, c" },
] as const;

export type NumberStyle = (typeof STYLES)[number]["value"];

/** Ways to write around the number. {n} is the number of the page, {total} that of the last one. */
export const TEMPLATES = [
  { value: "{n}", label: "1" },
  { value: "{n} / {total}", label: "1 / 10" },
  { value: "Page {n}", label: "Page 1" },
  { value: "Page {n} of {total}", label: "Page 1 of 10" },
  { value: "- {n} -", label: "- 1 -" },
] as const;

const ROMAN = [
  [1000, "m"],
  [900, "cm"],
  [500, "d"],
  [400, "cd"],
  [100, "c"],
  [90, "xc"],
  [50, "l"],
  [40, "xl"],
  [10, "x"],
  [9, "ix"],
  [5, "v"],
  [4, "iv"],
  [1, "i"],
] as const;

/** Writes a number in small Roman numerals. */
const toRoman = (number: number): string => {
  let rest = number;
  let text = "";
  for (const [value, letters] of ROMAN)
    for (; rest >= value; rest -= value) text += letters;
  return text;
};

/** Writes a number in a style. Letters go on with aa, bb after z, as PDF readers count them. */
export const writeNumber = (number: number, style: NumberStyle): string => {
  if (number < 1 || style === "1") return String(number);
  if (style === "01") return String(number).padStart(2, "0");
  if (style === "a")
    return String.fromCharCode(97 + ((number - 1) % 26)).repeat(
      Math.ceil(number / 26),
    );
  const roman = toRoman(number);
  return style === "I" ? roman.toUpperCase() : roman;
};

export type NumberSettings = {
  /** Indexes of the pages that get a number. */
  pages: readonly number[];
  start: number;
  style: NumberStyle;
  template: string;
  spot: Spot;
  /** Swaps left and right on every second page, for sheets printed on both sides. */
  mirrored: boolean;
  margin: { edge: number; side: number };
  look: Look;
};

/** Works out the number for each page. Pages without one in between still count, as they do in books. */
export const planNumbers = (
  sizes: readonly Size[],
  {
    pages,
    start,
    style,
    template,
    spot,
    mirrored,
    margin,
    look,
  }: NumberSettings,
): Map<number, Mark[]> => {
  const [first, last] = [Math.min(...pages), Math.max(...pages)];
  const total = writeNumber(start + last - first, style);
  return new Map(
    pages.map((page) => {
      const text = template
        .replaceAll("{n}", writeNumber(start + page - first, style))
        .replaceAll("{total}", total);
      const own = mirrored && (page - first) % 2 ? mirrorSpot(spot) : spot;
      return [page, [placeInSpot(text, own, sizes[page], look, margin)]];
    }),
  );
};
