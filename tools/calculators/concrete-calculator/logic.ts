import { CU_M_PER_CU_FT } from "../gravel-and-mulch-calculator/logic";

/** Where a field is measured: long sides in feet or metres, small ones in inches or centimetres. */
type FieldKind = "long" | "small" | "count";

export const SHAPES = [
  {
    value: "slab",
    label: "Slab, footing or wall",
    fields: [
      { key: "a", label: "Length", kind: "long" },
      { key: "b", label: "Width or height", kind: "long" },
      { key: "c", label: "Thickness", kind: "small" },
    ],
  },
  {
    value: "column",
    label: "Round column or pier",
    fields: [
      { key: "a", label: "Diameter", kind: "small" },
      { key: "b", label: "Height", kind: "long" },
    ],
  },
  {
    value: "post",
    label: "Post hole",
    fields: [
      { key: "a", label: "Hole width", kind: "small" },
      { key: "b", label: "Hole depth", kind: "small" },
      { key: "c", label: "Square post, side", kind: "small" },
    ],
  },
  {
    value: "steps",
    label: "Solid steps",
    fields: [
      { key: "a", label: "Width of the steps", kind: "long" },
      { key: "b", label: "Rise of a step", kind: "small" },
      { key: "c", label: "Depth of a tread", kind: "small" },
      { key: "d", label: "Number of steps", kind: "count" },
    ],
  },
] as const satisfies readonly {
  value: string;
  label: string;
  fields: readonly { key: PartKey; label: string; kind: FieldKind }[];
}[];

export type PartKey = "a" | "b" | "c" | "d";
export type ShapeId = (typeof SHAPES)[number]["value"];

/** Returns the volume of one part in cubic metres, from sides in metres. */
export const volumeOf = (
  shape: ShapeId,
  { a, b, c = 0, d = 1 }: { a: number; b: number; c?: number; d?: number },
): number =>
  ({
    slab: a * b * c,
    column: Math.PI * (a / 2) ** 2 * b,
    post: (Math.PI * (a / 2) ** 2 - c ** 2) * b,
    // Each step rests on the ones before it, so step 3 is three risers high.
    steps: (a * b * c * d * (d + 1)) / 2,
  })[shape];

/** Tells whether a square post fits into a round hole. */
export const postFits = (hole: number, post: number): boolean =>
  post * Math.SQRT2 < hole;

/** Kilograms per cubic metre of set concrete: 145 lb per cubic foot, the middle of the usual 140 to 150. */
export const CONCRETE_DENSITY = (145 * 0.45359237) / CU_M_PER_CU_FT;

/**
 * Concrete from one bag of dry mix, in cubic metres. Pound bags: Quikrete data sheet 1101. 20 kg: 110 bags
 * per cubic metre, Cement Australia. 25 kg: about 12 litres, Instarmac. Checked on 29 December 2026.
 */
export const BAGS = [
  { value: "lb80", label: "80 lb bag", volume: 0.6 * CU_M_PER_CU_FT },
  { value: "lb60", label: "60 lb bag", volume: 0.45 * CU_M_PER_CU_FT },
  { value: "lb50", label: "50 lb bag", volume: 0.375 * CU_M_PER_CU_FT },
  { value: "lb40", label: "40 lb bag", volume: 0.3 * CU_M_PER_CU_FT },
  { value: "kg25", label: "25 kg bag", volume: 0.012 },
  { value: "kg20", label: "20 kg bag", volume: 1 / 110 },
] as const;

export type BagId = (typeof BAGS)[number]["value"];

/** Counts the bags of dry mix for a volume in cubic metres. */
export const countBags = (volume: number, bag: BagId): number =>
  // The nudge keeps an exact fit from gaining a bag to rounding dust.
  Math.ceil(
    volume / (BAGS.find(({ value }) => value === bag) ?? BAGS[0]).volume - 1e-9,
  );

/** Mixes by volume: cement, sand, stone. */
export const MIXES = [
  {
    value: "1:1.5:3",
    label: "1 : 1.5 : 3, slabs and columns",
    parts: [1, 1.5, 3],
  },
  { value: "1:2:4", label: "1 : 2 : 4, paths and floors", parts: [1, 2, 4] },
  { value: "1:3:6", label: "1 : 3 : 6, base layers", parts: [1, 3, 6] },
] as const;

export type MixId = (typeof MIXES)[number]["value"];

/** Dry materials shrink when mixed, because sand and cement fill the gaps between the stones. */
export const DRY_FACTOR = 1.54;

/** Kilograms per cubic metre of loose cement. */
export const CEMENT_DENSITY = 1440;

export const CEMENT_BAGS = [
  { value: "50", label: "50 kg bag", kilograms: 50 },
  { value: "25", label: "25 kg bag", kilograms: 25 },
  { value: "20", label: "20 kg bag", kilograms: 20 },
  { value: "94", label: "94 lb bag", kilograms: 94 * 0.45359237 },
] as const;

export type CementBagId = (typeof CEMENT_BAGS)[number]["value"];

export type Ingredients = {
  /** Kilograms. */
  cement: number;
  bags: number;
  /** Cubic metres. */
  sand: number;
  stone: number;
};

/** Splits a volume of concrete into cement, sand and stone. */
export const mixFor = (
  volume: number,
  mix: MixId,
  bag: CementBagId,
): Ingredients => {
  const { parts } = MIXES.find(({ value }) => value === mix) ?? MIXES[0];
  const share =
    (volume * DRY_FACTOR) / parts.reduce<number>((sum, part) => sum + part, 0);
  const cement = share * parts[0] * CEMENT_DENSITY;
  const { kilograms } =
    CEMENT_BAGS.find(({ value }) => value === bag) ?? CEMENT_BAGS[0];
  return {
    cement,
    bags: Math.ceil(cement / kilograms - 1e-9),
    sand: share * parts[1],
    stone: share * parts[2],
  };
};
