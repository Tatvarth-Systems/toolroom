import { round } from "@/lib/color";

export type Direction = "px-to-rem" | "rem-to-px";

/** Font size of the page in browsers, unless a visitor or the page changes it. */
export const BROWSER_ROOT = 16;

/** Sizes that turn up in most designs. */
export const COMMON = [
  1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64, 80, 96,
  128,
];

/** Turns pixels into rem. */
export const toRem = (pixels: number, root: number): number =>
  round(pixels / root, 4);

/** Turns rem into pixels. */
export const toPx = (rem: number, root: number): number => round(rem * root, 4);

// Comments, strings, addresses, escaped class names such as .w-\[16px\] and media queries come first, so that lengths inside them are not
// taken for lengths of the page.
const PARTS =
  /(\/\*[\s\S]*?(?:\*\/|$)|"(?:[^"\\\n]|\\[\s\S])*"|'(?:[^'\\\n]|\\[\s\S])*'|url\([^)]*\)|(?<!:)\/\/[^\n]*|[.#](?:[\w-]*\\[^\n])+[\w-]*)|(@media[^{;]*)|(?<![\w.-])([+-]?(?:\d+(?:\.\d+)?|\.\d+))(px|rem)\b/gi;

export type ConvertOptions = {
  direction: Direction;
  root: number;
  /** Pixel values up to this size stay as they are, such as thin borders. */
  keep: number;
  /** Whether lengths in media queries are converted as well. */
  media: boolean;
};

/** Converts every length in a stylesheet and leaves everything else untouched. */
export const convertCss = (
  css: string,
  options: ConvertOptions,
): { css: string; count: number } => {
  const { direction, root, keep, media } = options;
  let count = 0;
  const result = css.replace(
    PARTS,
    (
      whole: string,
      skipped?: string,
      query?: string,
      number?: string,
      unit?: string,
    ) => {
      if (skipped) return whole;
      if (query) {
        if (!media) return whole;
        // In media queries, rem means the browser's own size, whatever the page sets.
        const inside = convertCss(query.slice(1), {
          ...options,
          root: BROWSER_ROOT,
          keep: 0,
        });
        count += inside.count;
        return `@${inside.css}`;
      }
      const value = Number(number);
      const from = direction === "px-to-rem" ? "px" : "rem";
      if (unit?.toLowerCase() !== from || value === 0) return whole;
      if (from === "px" && Math.abs(value) <= keep) return whole;
      count += 1;
      return from === "px"
        ? `${toRem(value, root)}rem`
        : `${toPx(value, root)}px`;
    },
  );
  return { css: result, count };
};
