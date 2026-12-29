import { MONTH_NAMES, type DayNumber } from "@/lib/dates";
import { formatMoney, roundTo } from "@/lib/money";

/** One step of a tax: the rate, in percent, up to an amount. */
export type Band = { name: string; upTo: number; rate: number };

/** The part of an amount in one band, and the tax on it. */
export type BandTax = Band & { from: number; amount: number; tax: number };

/** Splits an amount over bands and works out the tax in each; bands that aren't reached are left out. */
export const taxByBand = (
  amount: number,
  bands: readonly Band[],
): BandTax[] => {
  let from = 0;
  const parts: BandTax[] = [];
  for (const band of bands) {
    const part = Math.min(amount, band.upTo) - from;
    if (part <= 0) break;
    parts.push({ ...band, from, amount: part, tax: (part * band.rate) / 100 });
    from = band.upTo;
  }
  return parts;
};

/** Adds up the tax in every band. */
export const sumTax = (parts: readonly BandTax[]): number =>
  parts.reduce((sum, { tax }) => sum + tax, 0);

/**
 * Payroll figures for 6 April 2026 to 5 April 2027. Source: GOV.UK, "Rates and thresholds for employers
 * 2026 to 2027", checked 29 December 2026.
 */
export const PAYROLL = {
  year: "2026-27",
  personalAllowance: 12_570,
  /** The allowance shrinks by £1 for every £2 above this. */
  taperFrom: 100_000,
  /** Employee's National Insurance. */
  primaryThreshold: 12_570,
  upperLimit: 50_270,
  mainRate: 8,
  upperRate: 2,
  /** Employer's National Insurance. */
  secondaryThreshold: 5000,
  employerRate: 15,
  employmentAllowance: 10_500,
  /** Earnings that automatic pension enrolment counts. */
  pensionFrom: 6240,
  pensionTo: 50_270,
  minimumWage: 12.71,
} as const;

export type Region = "england" | "scotland" | "wales";

/** Income tax bands on pay above the Personal Allowance. Wales has the same rates as England and Northern Ireland. */
export const INCOME_TAX: Readonly<Record<Region, readonly Band[]>> = (() => {
  const main: readonly Band[] = [
    { name: "Basic rate", upTo: 37_700, rate: 20 },
    { name: "Higher rate", upTo: 125_140, rate: 40 },
    { name: "Additional rate", upTo: Infinity, rate: 45 },
  ];
  return {
    england: main,
    wales: main,
    scotland: [
      { name: "Starter rate", upTo: 3967, rate: 19 },
      { name: "Basic rate", upTo: 16_956, rate: 20 },
      { name: "Intermediate rate", upTo: 31_092, rate: 21 },
      { name: "Higher rate", upTo: 62_430, rate: 42 },
      { name: "Advanced rate", upTo: 125_140, rate: 45 },
      { name: "Top rate", upTo: Infinity, rate: 48 },
    ],
  };
})();

/** Formats pounds, rounded to whole ones. */
export const pounds = (value: number): string =>
  formatMoney(Math.round(value), "GBP");

/** Formats pounds and pence. */
export const pence = (value: number): string =>
  formatMoney(roundTo(value), "GBP", { fixed: true });

/** Writes a day the British way in full, e.g. "4 July 2026". */
export const ukDay = (day: DayNumber): string => {
  const date = new Date(day * 86_400_000);
  return `${date.getUTCDate()} ${MONTH_NAMES[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
};
