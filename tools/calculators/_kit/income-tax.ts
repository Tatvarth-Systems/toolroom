import { roundTo } from "@/lib/money";

/**
 * Income tax of a resident individual for tax year 2026-27 (1 April 2026 to 31 March 2027), on
 * income taxed at the normal slab rates.
 *
 * New regime slabs (section 202), rebate (156), standard deduction (19), deductions (22, 123, 124,
 * 126) and rounding (516) were read in the Income-tax Act, 2025, as passed by the Lok Sabha. Old
 * regime slabs, surcharge and cess come from published summaries of the Finance Act, 2026, which
 * also say it left the slabs alone. Checked on 28 December 2026.
 */
export const TAX_YEAR = "2026-27";

export type Regime = "new" | "old";
/** Age on any day of the tax year; it only matters in the old regime. */
export type AgeBand = "below-60" | "60-to-79" | "80-plus";

type Slab = { upTo: number; rate: number };

const NEW_SLABS: readonly Slab[] = [
  { upTo: 400_000, rate: 0 },
  { upTo: 800_000, rate: 5 },
  { upTo: 1_200_000, rate: 10 },
  { upTo: 1_600_000, rate: 15 },
  { upTo: 2_000_000, rate: 20 },
  { upTo: 2_400_000, rate: 25 },
  { upTo: Infinity, rate: 30 },
];

const OLD_NIL: Readonly<Record<AgeBand, number>> = {
  "below-60": 250_000,
  "60-to-79": 300_000,
  "80-plus": 500_000,
};

/** Surcharge by income, highest band first. */
const SURCHARGE: Readonly<Record<Regime, readonly (readonly number[])[]>> = {
  new: [
    [20_000_000, 25],
    [10_000_000, 15],
    [5_000_000, 10],
  ],
  old: [
    [50_000_000, 37],
    [20_000_000, 25],
    [10_000_000, 15],
    [5_000_000, 10],
  ],
};

export const STANDARD_DEDUCTION: Readonly<Record<Regime, number>> = {
  new: 75_000,
  old: 50_000,
};
const REBATE: Readonly<Record<Regime, { income: number; most: number }>> = {
  new: { income: 1_200_000, most: 60_000 },
  old: { income: 500_000, most: 12_500 },
};
const CESS_PERCENT = 4;

/** Highest amounts each old regime deduction can reach. */
export const OLD_LIMITS = {
  savings: 150_000,
  /** Family and parents, all of them senior citizens. */
  health: 100_000,
  ownNps: 50_000,
  homeLoan: 200_000,
  professionTax: 2_500,
} as const;

/** Returns the slabs of a regime for an age. */
export const slabsFor = (regime: Regime, age: AgeBand): readonly Slab[] =>
  regime === "new"
    ? NEW_SLABS
    : [
        { upTo: OLD_NIL[age], rate: 0 },
        ...(OLD_NIL[age] < 500_000 ? [{ upTo: 500_000, rate: 5 }] : []),
        { upTo: 1_000_000, rate: 20 },
        { upTo: Infinity, rate: 30 },
      ];

/** Rounds to the nearest ten rupees, after dropping paise, as section 516 asks. */
export const roundToTen = (value: number): number =>
  Math.round(Math.floor(roundTo(value)) / 10) * 10;

export type SlabTax = { from: number; upTo: number; rate: number; tax: number };

/** Splits an income over the slabs it reaches. */
const spread = (
  income: number,
  regime: Regime,
  age: AgeBand,
): readonly SlabTax[] => {
  const slabs = slabsFor(regime, age);
  return slabs
    .map(({ upTo, rate }, index) => {
      const from = index ? slabs[index - 1].upTo : 0;
      const inside = Math.max(0, Math.min(income, upTo) - from);
      return { from, upTo, rate, tax: (inside * rate) / 100, inside };
    })
    .filter(({ inside }) => inside > 0)
    .map(({ from, upTo, rate, tax }) => ({ from, upTo, rate, tax }));
};

/** Adds up the slab tax. */
const slabTax = (income: number, regime: Regime, age: AgeBand): number =>
  spread(income, regime, age).reduce((sum, { tax }) => sum + tax, 0);

/** Finds the rebate, including the relief that stops tax from passing the income above ₹12 lakh. */
const rebateFor = (income: number, tax: number, regime: Regime): number => {
  const { income: limit, most } = REBATE[regime];
  if (income <= limit) return Math.min(tax, most);
  return regime === "new" ? Math.max(0, tax - (income - limit)) : 0;
};

/** Finds the surcharge, kept low enough that a rupee more income never costs more than a rupee. */
const surchargeFor = (
  income: number,
  tax: number,
  regime: Regime,
  age: AgeBand,
): number => {
  const bands = SURCHARGE[regime];
  const index = bands.findIndex(([above]) => income > above);
  if (index < 0) return 0;
  const [threshold, rate] = bands[index];
  const before = bands[index + 1]?.[1] ?? 0;
  const atThreshold = slabTax(threshold, regime, age) * (1 + before / 100);
  return Math.max(
    0,
    Math.min((tax * rate) / 100, atThreshold + income - threshold - tax),
  );
};

export type TaxBill = {
  /** Total income, rounded to ten rupees. */
  income: number;
  slabs: readonly SlabTax[];
  slabTax: number;
  rebate: number;
  surcharge: number;
  cess: number;
  total: number;
};

/** Works out the whole year's tax on a total income, after all deductions. */
export const taxOn = (
  totalIncome: number,
  regime: Regime,
  age: AgeBand = "below-60",
): TaxBill => {
  const income = roundToTen(Math.max(0, totalIncome));
  const slabs = spread(income, regime, age);
  const tax = slabs.reduce((sum, slab) => sum + slab.tax, 0);
  const rebate = rebateFor(income, tax, regime);
  const surcharge = surchargeFor(income, tax, regime, age);
  const cess = ((tax - rebate + surcharge) * CESS_PERCENT) / 100;
  return {
    income,
    slabs,
    slabTax: tax,
    rebate,
    surcharge,
    cess,
    total: roundToTen(tax - rebate + surcharge + cess),
  };
};
