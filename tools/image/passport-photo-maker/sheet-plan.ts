import type { Size } from "../_kit/size-plan";

/** Paper sizes in millimeters, with the short side first. */
export const PAPERS = [
  { value: "4x6", label: "10 × 15 cm (4 × 6 in)", short: 101.6, long: 152.4 },
  { value: "5x7", label: "13 × 18 cm (5 × 7 in)", short: 127, long: 177.8 },
  { value: "a4", label: "A4", short: 210, long: 297 },
  { value: "letter", label: "US Letter", short: 215.9, long: 279.4 },
] as const;

export type Paper = (typeof PAPERS)[number]["value"];

export type SheetPlan = {
  /** The paper in millimeters, turned the way that fits more photos. */
  paper: Size;
  /** The upper left corner of each photo in millimeters. */
  places: { x: number; y: number }[];
};

/** Space that printers can't reach, and space between photos, in millimeters. */
const EDGE = 3;
const GAP = 2;

/** Counts how many photos fit along one side. */
const along = (room: number, side: number): number =>
  Math.max(0, Math.floor((room - 2 * EDGE + GAP) / (side + GAP)));

/** Places as many photos as fit on a sheet, in the middle of it, or fewer if asked. */
export const planSheet = (
  photo: Size,
  paper: Paper,
  copies = Infinity,
): SheetPlan => {
  const { short, long } = PAPERS.find(({ value }) => value === paper)!;
  const [best] = [
    { width: short, height: long },
    { width: long, height: short },
  ]
    .map((sheet) => ({
      sheet,
      columns: along(sheet.width, photo.width),
      rows: along(sheet.height, photo.height),
    }))
    .sort((a, b) => b.columns * b.rows - a.columns * a.rows);
  const count = Math.min(copies, best.columns * best.rows);
  const columns = Math.min(best.columns, count);
  const rows = columns ? Math.ceil(count / columns) : 0;
  const left = (best.sheet.width - columns * (photo.width + GAP) + GAP) / 2;
  const top = (best.sheet.height - rows * (photo.height + GAP) + GAP) / 2;
  return {
    paper: best.sheet,
    places: Array.from({ length: count }, (_, index) => ({
      x: left + (index % columns) * (photo.width + GAP),
      y: top + Math.floor(index / columns) * (photo.height + GAP),
    })),
  };
};
