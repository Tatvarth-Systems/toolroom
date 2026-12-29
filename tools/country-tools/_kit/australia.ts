import { formatMoney, roundTo } from "@/lib/money";

import type { Band } from "./bands";

/** Who is paid: an Australian resident for tax, a foreign resident, or someone on a working holiday visa. */
export type Residency = "resident" | "foreign" | "holiday";

/**
 * Income tax bands for 1 July 2026 to 30 June 2027. Sources: the ATO's rate pages, Act No. 28 of 2025
 * and Budget 2026-27, checked 29 December 2026.
 */
export const INCOME_TAX: Readonly<Record<Residency, readonly Band[]>> = {
  resident: [
    { name: "Tax-free threshold", upTo: 18_200, rate: 0 },
    { name: "15% rate", upTo: 45_000, rate: 15 },
    { name: "30% rate", upTo: 135_000, rate: 30 },
    { name: "37% rate", upTo: 190_000, rate: 37 },
    { name: "45% rate", upTo: Infinity, rate: 45 },
  ],
  foreign: [
    { name: "30% rate", upTo: 135_000, rate: 30 },
    { name: "37% rate", upTo: 190_000, rate: 37 },
    { name: "45% rate", upTo: Infinity, rate: 45 },
  ],
  holiday: [
    { name: "15% rate", upTo: 45_000, rate: 15 },
    { name: "30% rate", upTo: 135_000, rate: 30 },
    { name: "37% rate", upTo: 190_000, rate: 37 },
    { name: "45% rate", upTo: Infinity, rate: 45 },
  ],
};

/** Other pay figures for 2026-27. Sources: ATO and Fair Work Commission, checked 29 December 2026. */
export const AUSTRALIA = {
  year: "2026-27",
  medicareRate: 2,
  /** No Medicare levy up to here, then 10% of the rest until the full levy is reached. */
  medicareFrom: 28_011,
  superRate: 12,
  /** Pay above this earns no compulsory super. */
  superPayLimit: 270_830,
  /** Most that can go into super before tax. */
  superCap: 32_500,
  minimumWage: 26.44,
} as const;

/** Medicare levy surcharge for single people without private hospital cover. */
export const SURCHARGE = [
  { from: 164_000, rate: 1.5 },
  { from: 123_000, rate: 1.25 },
  { from: 105_000, rate: 1 },
] as const;

/** Repayments of HELP and other study loans, on income between two amounts. */
export const LOAN_STEPS: readonly Band[] = [
  { name: "No repayment", upTo: 69_528, rate: 0 },
  { name: "15%", upTo: 129_717, rate: 15 },
  { name: "17%", upTo: 186_051, rate: 17 },
];

/** Formats Australian dollars, rounded to whole ones. */
export const aud = (value: number): string =>
  formatMoney(Math.round(value), "AUD");

/** Formats Australian dollars and cents. */
export const audCents = (value: number): string =>
  formatMoney(roundTo(value), "AUD", { fixed: true });
