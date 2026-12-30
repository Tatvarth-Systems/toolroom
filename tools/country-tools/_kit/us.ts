import { MONTH_NAMES, type DayNumber } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import {
  WAGE_BASE,
  type TaxYear,
} from "@/tools/country-tools/us-self-employment-tax-calculator/logic";

export { WAGE_BASE, type TaxYear };

/** Tax years the US tools know, for a choice on the page. */
export const TAX_YEARS = [
  { value: "2026", label: "2026" },
  { value: "2027", label: "2027" },
] as const;

/** How someone files a federal return; married people who file alone share the single table on a paycheck. */
export type FilingStatus = "single" | "joint" | "head";

/** Federal income tax rates, in percent, from the lowest bracket up. */
export const TAX_RATES = [10, 12, 22, 24, 32, 35, 37] as const;

type YearFigures = {
  standardDeduction: Readonly<Record<FilingStatus, number>>;
  /** Taxable income where each bracket ends; the last one has no end. */
  brackets: Readonly<Record<FilingStatus, readonly number[]>>;
  childCredit: number;
};

/**
 * Federal figures by tax year. Sources: Rev. Proc. 2025-32 for 2026 and Rev. Proc. 2026-35 for 2027,
 * checked against the tables in Publication 15-T for both years on December 29, 2026.
 */
export const FEDERAL: Readonly<Record<TaxYear, YearFigures>> = {
  2026: {
    standardDeduction: { single: 16_100, joint: 32_200, head: 24_150 },
    brackets: {
      single: [12_400, 50_400, 105_700, 201_775, 256_225, 640_600],
      joint: [24_800, 100_800, 211_400, 403_550, 512_450, 768_700],
      head: [17_700, 67_450, 105_700, 201_750, 256_200, 640_600],
    },
    childCredit: 2200,
  },
  2027: {
    standardDeduction: { single: 16_600, joint: 33_200, head: 24_925 },
    brackets: {
      single: [12_800, 52_025, 109_125, 208_325, 264_550, 661_375],
      joint: [25_600, 104_050, 218_250, 416_650, 529_100, 793_650],
      head: [18_250, 69_650, 109_100, 208_300, 264_550, 661_350],
    },
    childCredit: 2300,
  },
};

/** Credit for a dependent who is not a child under 17, set by law. */
export const OTHER_DEPENDENT_CREDIT = 500;

/** Works out federal income tax on taxable income; `scale` 0.5 halves the brackets, as for two jobs. */
export const federalTax = (
  taxable: number,
  year: TaxYear,
  status: FilingStatus,
  scale = 1,
): number => {
  let from = 0;
  let tax = 0;
  for (const [index, rate] of TAX_RATES.entries()) {
    const to = (FEDERAL[year].brackets[status][index] ?? Infinity) * scale;
    if (taxable <= from) break;
    tax += ((Math.min(taxable, to) - from) * rate) / 100;
    from = to;
  }
  return tax;
};

/** Finds the rate on the next dollar of taxable income, in percent; 0 when there is no taxable income. */
export const topRate = (
  taxable: number,
  year: TaxYear,
  status: FilingStatus,
  scale = 1,
): number => {
  if (taxable <= 0) return 0;
  const index = FEDERAL[year].brackets[status].findIndex(
    (end) => taxable <= end * scale,
  );
  return TAX_RATES[index === -1 ? TAX_RATES.length - 1 : index];
};

/** Writes a day the American way, e.g. "Jul 4, 2026". */
export const usDay = (day: DayNumber): string => {
  const date = new Date(day * 86_400_000);
  return `${MONTH_NAMES[date.getUTCMonth()].slice(0, 3)} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
};

/** Formats dollars, rounded to whole ones. */
export const dollars = (value: number): string =>
  formatMoney(Math.round(value), "USD");

/** Formats dollars and cents. */
export const cents = (value: number): string =>
  formatMoney(value, "USD", { fixed: true });
