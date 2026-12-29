import { roundTo } from "@/lib/money";

export const CU_M_PER_CU_FT = 0.3048 ** 3;
export const CU_M_PER_CU_YD = 0.9144 ** 3;
const KG_PER_LB = 0.45359237;
export const KG_PER_TON = 2000 * KG_PER_LB;

/** Turns pounds per cubic yard, as US suppliers give it, into kilograms per cubic metre. */
export const fromPoundsPerYard = (pounds: number): number =>
  (pounds * KG_PER_LB) / CU_M_PER_CU_YD;

/**
 * Usual weights of loose material in pounds per cubic yard, and a common depth in inches. They sit in the
 * middle of the ranges that suppliers and engineering tables give; moisture alone changes them by 20%.
 * Checked on 29 December 2026.
 */
export const MATERIALS = [
  { value: "gravel", label: "Gravel or pea gravel", pounds: 2835, inches: 2 },
  { value: "crushed", label: "Crushed stone", pounds: 2700, inches: 4 },
  { value: "sand", label: "Sand", pounds: 3000, inches: 1 },
  { value: "topsoil", label: "Topsoil", pounds: 2350, inches: 4 },
  { value: "bark", label: "Bark mulch", pounds: 506, inches: 3 },
  { value: "chips", label: "Wood chips", pounds: 674, inches: 3 },
] as const;

export type MaterialId = (typeof MATERIALS)[number]["value"];

/** Bags on sale, by what is printed on them: a volume in cubic metres or a weight in kilograms. */
export const BAGS = [
  { value: "none", label: "Loose, no bags" },
  { value: "ft2", label: "2 cu ft bag", volume: 2 * CU_M_PER_CU_FT },
  { value: "ft3", label: "3 cu ft bag", volume: 3 * CU_M_PER_CU_FT },
  { value: "ft05", label: "0.5 cu ft bag", volume: 0.5 * CU_M_PER_CU_FT },
  { value: "l50", label: "50 litre bag", volume: 0.05 },
  { value: "l60", label: "60 litre bag", volume: 0.06 },
  { value: "lb50", label: "50 lb bag", weight: 50 * KG_PER_LB },
  { value: "kg20", label: "20 kg bag", weight: 20 },
  { value: "kg25", label: "25 kg bag", weight: 25 },
  { value: "bulk", label: "Bulk bag, 800 kg", weight: 800 },
] as const satisfies readonly {
  value: string;
  label: string;
  volume?: number;
  weight?: number;
}[];

export type BagId = (typeof BAGS)[number]["value"];

export type LayerInput = {
  /** Square metres. */
  area: number;
  /** Metres. */
  depth: number;
  extraPercent: number;
  /** Kilograms per cubic metre. */
  density: number;
  bag: BagId;
};

export type LayerAnswer = {
  /** Cubic metres to order, with the extra. */
  volume: number;
  /** Kilograms. */
  weight: number;
  bags?: number;
};

/** Works out how much loose material a layer takes, and how many bags. */
export const planLayer = ({
  area,
  depth,
  extraPercent,
  density,
  bag,
}: LayerInput): LayerAnswer => {
  const volume = area * depth * (1 + extraPercent / 100);
  const weight = volume * density;
  const size: { value: string; volume?: number; weight?: number } | undefined =
    BAGS.find(({ value }) => value === bag);
  const exact = size?.volume
    ? volume / size.volume
    : size?.weight
      ? weight / size.weight
      : undefined;
  return {
    volume,
    weight,
    // The nudge keeps an exact fit from gaining a bag to rounding dust.
    bags: exact === undefined ? undefined : Math.ceil(exact - 1e-9),
  };
};

/** Gives the square feet that one cubic yard covers at a depth in inches. */
export const coverPerYard = (inches: number): number =>
  roundTo(324 / inches, 0);
