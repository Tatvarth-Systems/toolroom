import { formatMoney, roundTo } from "@/lib/money";

import type { Band } from "./bands";

/**
 * Payroll figures for January to December 2027. Source: CRA, "T4127 Payroll Deductions Formulas",
 * 124th edition, and its tables 8.1 to 8.7 as CSV files, checked 29 December 2026. The lower base
 * rate for the Canada Pension Plan became law with Bill C-30 in June 2026.
 */
export const CANADA = {
  year: "2027",
  /** Canada Pension Plan (CPP), employee's share. */
  cppExemption: 3500,
  cppLimit: 76_700,
  cppRate: 5.75,
  /** The part of the rate that earns a tax credit; the rest is taken off taxable income. */
  cppBaseRate: 4.75,
  cpp2Limit: 87_400,
  cpp2Rate: 4,
  /** Employment Insurance (EI). */
  eiLimit: 70_800,
  eiRate: 1.64,
  /** Federal basic personal amount, which falls between the two incomes. */
  basicAmount: 16_879,
  basicAmountLow: 15_214,
  basicFallsFrom: 186_157,
  basicFallsTo: 265_203,
  /** Canada employment amount. */
  employmentAmount: 1540,
} as const;

/** Builds bands from the rates and the amounts where each one starts, as the CRA prints them. */
const bands = (rates: string, starts: string): readonly Band[] => {
  const from = starts.split(" ").map(Number);
  return rates.split(" ").map((rate, index) => ({
    name: `${rate}% rate`,
    upTo: from[index] ?? Infinity,
    rate: Number(rate),
  }));
};

export const FEDERAL_BANDS = bands(
  "14 20.5 26 29 33",
  "60044 120088 186157 265203",
);

type Province = {
  name: string;
  /** Basic personal amount. Manitoba's and Yukon's also depend on income. */
  basic: number;
  bands: readonly Band[];
};

/** Every province and territory except Quebec, which runs its own tax and pension plan. */
export const PROVINCES = {
  AB: {
    name: "Alberta",
    basic: 23_225,
    bands: bands("8 10 12 13 14 15", "62424 157344 188813 251750 377625"),
  },
  BC: {
    name: "British Columbia",
    basic: 13_216,
    bands: bands(
      "5.6 7.7 10.5 12.29 14.7 16.8 20.5",
      "50363 100728 115648 140430 190405 265545",
    ),
  },
  MB: {
    name: "Manitoba",
    basic: 15_780,
    bands: bands("10.8 12.75 17.4", "47000 100000"),
  },
  NB: {
    name: "New Brunswick",
    basic: 14_019,
    bands: bands("9.4 14 16 19.5", "53693 107388 198902"),
  },
  NL: {
    name: "Newfoundland and Labrador",
    basic: 15_495,
    bands: bands(
      "8.7 14.5 15.8 17.8 19.8 20.8 21.3 21.8",
      "46152 92303 164792 230710 294734 589469 1178938",
    ),
  },
  NT: {
    name: "Northwest Territories",
    basic: 18_672,
    bands: bands("5.9 8.6 12.2 14.05", "54381 108765 176827"),
  },
  NS: {
    name: "Nova Scotia",
    basic: 12_350,
    bands: bands("8.79 14.95 16.67 17.5 21", "32080 64160 100827 162624"),
  },
  NU: {
    name: "Nunavut",
    basic: 20_170,
    bands: bands("4 7 9 11.5", "57252 114503 186156"),
  },
  ON: {
    name: "Ontario",
    basic: 13_261,
    bands: bands("5.05 9.15 11.16 12.16 13.16", "55023 110049 150000 220000"),
  },
  PE: {
    name: "Prince Edward Island",
    basic: 15_000,
    bands: bands(
      "9.5 13.47 16.6 17.62 19 20",
      "33928 65820 106890 142520 200000",
    ),
  },
  SK: {
    name: "Saskatchewan",
    basic: 21_411,
    bands: bands("10.5 12.5 14.5", "55950 159856"),
  },
  YT: {
    name: "Yukon",
    basic: 16_879,
    bands: bands("6.4 9 10.9 12.8 15", "60044 120088 186157 500000"),
  },
} as const satisfies Record<string, Province>;

export type ProvinceCode = keyof typeof PROVINCES;

/** Formats Canadian dollars, rounded to whole ones. */
export const cad = (value: number): string =>
  formatMoney(Math.round(value), "CAD");

/** Formats Canadian dollars and cents. */
export const cadCents = (value: number): string =>
  formatMoney(roundTo(value), "CAD", { fixed: true });
