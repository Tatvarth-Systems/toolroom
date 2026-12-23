import { round } from "@/lib/color";

export type Size = { width: number; height: number };

const INCH = 25.4;

export const UNITS = [
  { value: "cm", label: "cm", size: 10 },
  { value: "mm", label: "mm", size: 1 },
  { value: "in", label: "inch", size: INCH },
] as const;

export type Unit = (typeof UNITS)[number]["value"];

/** Millimeters in one unit. */
export const inMm = (unit: Unit): number =>
  UNITS.find(({ value }) => value === unit)!.size;

/** Paper and print sizes in millimeters, upright. */
export const PAPERS: readonly (Size & { value: string; label: string })[] = [
  { value: "4x6", label: "Photo 4 × 6 in", width: 101.6, height: 152.4 },
  { value: "5x7", label: "Photo 5 × 7 in", width: 127, height: 177.8 },
  { value: "8x10", label: "Photo 8 × 10 in", width: 203.2, height: 254 },
  { value: "a6", label: "A6, postcard", width: 105, height: 148 },
  { value: "a5", label: "A5", width: 148, height: 210 },
  { value: "a4", label: "A4", width: 210, height: 297 },
  { value: "a3", label: "A3", width: 297, height: 420 },
  { value: "a2", label: "A2", width: 420, height: 594 },
  { value: "a1", label: "A1", width: 594, height: 841 },
  { value: "a0", label: "A0", width: 841, height: 1189 },
  { value: "letter", label: "US Letter", width: 215.9, height: 279.4 },
  { value: "tabloid", label: "US Tabloid", width: 279.4, height: 431.8 },
  { value: "12x18", label: "Poster 12 × 18 in", width: 304.8, height: 457.2 },
  { value: "24x36", label: "Poster 24 × 36 in", width: 609.6, height: 914.4 },
  { value: "50x70", label: "Poster 50 × 70 cm", width: 500, height: 700 },
  { value: "card", label: "Business card 85 × 55 mm", width: 55, height: 85 },
  { value: "us-card", label: "US business card", width: 50.8, height: 88.9 },
];

/** Usual distances between eye and print, in centimeters. */
export const DISTANCES = [
  { value: 30, label: "In the hand, 30 cm" },
  { value: 60, label: "On a desk or shelf, 60 cm" },
  { value: 100, label: "On the wall, 1 m" },
  { value: 200, label: "Poster, 2 m" },
  { value: 500, label: "Banner, 5 m" },
  { value: 2000, label: "Billboard, 20 m" },
] as const;

/** Returns the pixels per inch beyond which a good eye sees no more detail, one sixtieth of a degree. */
export const neededPpi = (centimeters: number): number =>
  1 / ((centimeters / 2.54) * Math.tan(Math.PI / 180 / 60));

export type Verdict = "sharp" | "good" | "soft" | "coarse";

/** Judges a print by the pixels per inch and the distance it is seen from. */
export const judge = (ppi: number, centimeters: number): Verdict => {
  const share = ppi / neededPpi(centimeters);
  if (share >= 0.95) return "sharp";
  if (share >= 0.6) return "good";
  return share >= 0.35 ? "soft" : "coarse";
};

/** Turns paper so that it lies like the picture, or the other way when asked. */
export const layPaper = (paper: Size, picture: Size, turned: boolean): Size => {
  const long = Math.max(paper.width, paper.height);
  const short = Math.min(paper.width, paper.height);
  return picture.width > picture.height !== turned
    ? { width: long, height: short }
    : { width: short, height: long };
};

export type Print = {
  ppi: number;
  /** Size of the whole picture at that scale, in millimeters. */
  picture: Size;
  /** Share of the picture that falls off the paper, in percent. */
  cut: number;
};

/** Places a picture on paper: "fill" covers it and cuts the rest, "fit" shows all of it. */
export const placeOn = (
  pixels: Size,
  paper: Size,
  mode: "fill" | "fit",
): Print => {
  const scales = [paper.width / pixels.width, paper.height / pixels.height];
  const scale = mode === "fill" ? Math.max(...scales) : Math.min(...scales);
  const picture = {
    width: pixels.width * scale,
    height: pixels.height * scale,
  };
  const shown =
    (Math.min(picture.width, paper.width) *
      Math.min(picture.height, paper.height)) /
    (picture.width * picture.height);
  return { ppi: INCH / scale, picture, cut: round((1 - shown) * 100, 1) };
};

/** Returns the pixels that paper needs at a given density. */
export const pixelsFor = (paper: Size, ppi: number): Size => ({
  width: Math.ceil(round((paper.width / INCH) * ppi, 4)),
  height: Math.ceil(round((paper.height / INCH) * ppi, 4)),
});

/** Returns the size in millimeters at which a picture has a given density. */
export const sizeAtPpi = (pixels: Size, ppi: number): Size => ({
  width: (pixels.width / ppi) * INCH,
  height: (pixels.height / ppi) * INCH,
});

/** Adds the strip that is cut off after printing, on all four sides. */
export const withBleed = ({ width, height }: Size, bleed: number): Size => ({
  width: width + 2 * bleed,
  height: height + 2 * bleed,
});

/** Writes a size in the chosen unit. */
export const writeSize = ({ width, height }: Size, unit: Unit): string => {
  const decimals = unit === "mm" ? 0 : 1;
  const [a, b] = [width, height].map((side) =>
    round(side / inMm(unit), decimals).toLocaleString("en-US"),
  );
  return `${a} × ${b} ${unit}`;
};
