import { rectAt, type Drawing } from "./draw";

/** Paper in millimetres, upright. */
export const SHEET_PAPERS = {
  a4: { label: "A4", size: [210, 297] },
  a5: { label: "A5", size: [148, 210] },
  a3: { label: "A3", size: [297, 420] },
  letter: { label: "US Letter", size: [215.9, 279.4] },
} as const;
export type SheetPaper = keyof typeof SHEET_PAPERS;

export const SHEET_PAPER_OPTIONS = Object.entries(SHEET_PAPERS).map(
  ([value, { label }]) => ({ value, label }),
);

/**
 * Fonts of a sheet. Without system-ui on purpose: Apple's system font spaces letters wider at small
 * sizes, and a size of 4 millimetres counts as 4 pixels there.
 */
export const SHEET_FONT =
  "'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif";

/** CSS pixels in a millimetre. */
export const PIXELS = 96 / 25.4;

/** Tells whether a value names a paper. */
export const isSheetPaper = (value: unknown): value is SheetPaper =>
  typeof value === "string" && Object.hasOwn(SHEET_PAPERS, value);

/** Gives the width and height of a paper in millimetres, turned as wanted. */
export const sheetSize = (
  paper: SheetPaper,
  isWide: boolean,
): [number, number] => {
  const [short, long] = SHEET_PAPERS[paper].size;
  return isWide ? [long, short] : [short, long];
};

/** Puts parts drawn in millimetres on a whole sheet of paper, edge to edge. */
export const makeSheet = (
  parts: readonly string[],
  width: number,
  height: number,
): Drawing => ({
  svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}mm" height="${height}mm" viewBox="0 0 ${width} ${height}" stroke-width="0.2" font-family="${SHEET_FONT}">${rectAt(0, 0, width, height, "#fff")}${parts.join("")}</svg>`,
  width,
  height,
});

/** Mixes a colour with white; 0 keeps it and 1 is white. */
export const tint = (color: string, share: number): string =>
  `#${[1, 3, 5]
    .map((at) => {
      const value = parseInt(color.slice(at, at + 2), 16);
      return Math.round(value + (255 - value) * share)
        .toString(16)
        .padStart(2, "0");
    })
    .join("")}`;

/** Reads a colour that was saved, such as "#c2410c". */
export const readColor = (value: unknown, fallback: string): string =>
  typeof value === "string" && /^#[\da-f]{6}$/i.test(value) ? value : fallback;

/** Shortens a coordinate, so that sheets with thousands of lines stay small. */
export const short = (value: number): number => Math.round(value * 1000) / 1000;
