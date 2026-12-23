/** Points in one millimeter. A point is 1/72 inch. */
export const MM = 72 / 25.4;

export type Size = { width: number; height: number };

/** Paper sizes, upright, in millimeters. */
export const PAPERS = [
  { value: "a4", label: "A4", width: 210, height: 297 },
  { value: "letter", label: "US Letter", width: 215.9, height: 279.4 },
  { value: "a3", label: "A3", width: 297, height: 420 },
  { value: "a5", label: "A5", width: 148, height: 210 },
  { value: "a6", label: "A6", width: 105, height: 148 },
  { value: "legal", label: "US Legal", width: 215.9, height: 355.6 },
  { value: "tabloid", label: "US Tabloid", width: 279.4, height: 431.8 },
] as const satisfies readonly (Size & { value: string; label: string })[];

export type PaperName = (typeof PAPERS)[number]["value"];

/** Turns a size in millimeters into points. */
export const toPoints = ({ width, height }: Size): Size => ({
  width: width * MM,
  height: height * MM,
});

/** Gives a paper size in points, upright. */
export const paperSize = (paper: PaperName): Size =>
  toPoints(PAPERS.find(({ value }) => value === paper)!);

/** Turns a size by a quarter. */
export const flip = ({ width, height }: Size): Size => ({
  width: height,
  height: width,
});

/** Reads a length in millimeters that people type, or gives undefined when it is no number from 0 to the limit. */
export const readMm = (text: string, most: number): number | undefined => {
  const value = Number(text.trim().replace(",", ".") || "0");
  return value >= 0 && value <= most ? value : undefined;
};
