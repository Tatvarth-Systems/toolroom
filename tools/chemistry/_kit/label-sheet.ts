import type { Drawing } from "@/tools/office/_kit/draw";
import {
  makeSheet,
  SHEET_PAPERS,
  short,
  type SheetPaper,
} from "@/tools/office/_kit/sheet";

/** A sheet of equal labels in millimetres, centred on the paper. */
export type LabelStock = {
  label: string;
  paper: SheetPaper;
  width: number;
  height: number;
  columns: number;
  rows: number;
  /** Space between columns; rows touch. */
  gap: number;
};

/** Sizes of ready-made label sheets. */
export const STOCKS = {
  "a4-65": {
    label: "A4, 65 labels, 38.1 × 21.2 mm",
    paper: "a4",
    width: 38.1,
    height: 21.2,
    columns: 5,
    rows: 13,
    gap: 2.5,
  },
  "a4-24": {
    label: "A4, 24 labels, 70 × 37 mm",
    paper: "a4",
    width: 70,
    height: 37,
    columns: 3,
    rows: 8,
    gap: 0,
  },
  "a4-21": {
    label: "A4, 21 labels, 63.5 × 38.1 mm",
    paper: "a4",
    width: 63.5,
    height: 38.1,
    columns: 3,
    rows: 7,
    gap: 2.5,
  },
  "a4-14": {
    label: "A4, 14 labels, 99.1 × 38.1 mm",
    paper: "a4",
    width: 99.1,
    height: 38.1,
    columns: 2,
    rows: 7,
    gap: 2.5,
  },
  "a4-8": {
    label: "A4, 8 labels, 99.1 × 67.7 mm",
    paper: "a4",
    width: 99.1,
    height: 67.7,
    columns: 2,
    rows: 4,
    gap: 2.5,
  },
  "a4-4": {
    label: "A4, 4 labels, 99.1 × 139 mm",
    paper: "a4",
    width: 99.1,
    height: 139,
    columns: 2,
    rows: 2,
    gap: 2.5,
  },
  "a4-2": {
    label: "A4, 2 labels, 199.6 × 143.5 mm",
    paper: "a4",
    width: 199.6,
    height: 143.5,
    columns: 1,
    rows: 2,
    gap: 0,
  },
  "letter-30": {
    label: "Letter, 30 labels, 2.63 × 1 in",
    paper: "letter",
    width: 66.675,
    height: 25.4,
    columns: 3,
    rows: 10,
    gap: 3.175,
  },
  "letter-10": {
    label: "Letter, 10 labels, 4 × 2 in",
    paper: "letter",
    width: 101.6,
    height: 50.8,
    columns: 2,
    rows: 5,
    gap: 4.8,
  },
  "letter-6": {
    label: "Letter, 6 labels, 4 × 3.33 in",
    paper: "letter",
    width: 101.6,
    height: 84.67,
    columns: 2,
    rows: 3,
    gap: 4.8,
  },
} as const satisfies Record<string, LabelStock>;

/** Places labels on as many sheets as needed, starting after the ones already used on the first. */
export const placeLabels = (
  labels: readonly string[],
  stock: LabelStock,
  used = 0,
  hasFrame = false,
): Drawing[] => {
  const { width, height, columns, rows, gap } = stock;
  const [paperWidth, paperHeight] = SHEET_PAPERS[stock.paper].size;
  const left = (paperWidth - columns * width - (columns - 1) * gap) / 2;
  const top = (paperHeight - rows * height) / 2;
  const each = columns * rows;
  const count = Math.ceil((labels.length + used) / each);
  const frame = hasFrame
    ? `<rect width="${width}" height="${height}" fill="none" stroke="#a8a29e"/>`
    : "";
  return Array.from({ length: count }, (_, sheet) =>
    makeSheet(
      Array.from({ length: each }, (_, spot) => {
        const label = labels[sheet * each + spot - used];
        if (label === undefined) return "";
        const x = left + (spot % columns) * (width + gap);
        const y = top + Math.floor(spot / columns) * height;
        return `<svg x="${short(x)}" y="${short(y)}" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${label}${frame}</svg>`;
      }),
      paperWidth,
      paperHeight,
    ),
  );
};
