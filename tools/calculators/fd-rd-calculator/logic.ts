import type { TermUnit } from "../_kit/term";

export const PAYOUTS = [
  { value: "4", label: "Added every quarter (most banks)" },
  { value: "12", label: "Added every month" },
  { value: "2", label: "Added every half-year" },
  { value: "1", label: "Added every year" },
  { value: "pay-month", label: "Paid out to you every month" },
  { value: "pay-quarter", label: "Paid out to you every quarter" },
] as const;

export type Payout = (typeof PAYOUTS)[number]["value"];

export type DepositAnswer = {
  maturity: number;
  interest: number;
  /** Interest each time it is paid out; only for payout deposits. */
  payout?: number;
  /** Simple interest was used because the term is under six months. */
  simple: boolean;
  /** Full periods compounded, and the years left over that earn simple interest. */
  periods: number;
  leftover: number;
};

/** Turns a deposit's term into years, counting 365 days to a year as banks do. */
export const termInYears = (length: number, unit: TermUnit): number =>
  length / { years: 1, months: 12, days: 365 }[unit];

/**
 * Works out a fixed deposit. Interest compounds over full periods and the days left over earn
 * simple interest; terms under six months earn simple interest throughout. Checked in December
 * 2026 against the methods published by SBI, AU, Axis and Kotak banks.
 */
export const fixedDeposit = (
  amount: number,
  yearlyPercent: number,
  years: number,
  payout: Payout,
): DepositAnswer => {
  const rate = yearlyPercent / 100;
  if (payout === "pay-month" || payout === "pay-quarter") {
    const quarter = (amount * rate) / 4;
    // Interest paid before the quarter ends is discounted, so no one gains by taking it early.
    const each =
      payout === "pay-quarter"
        ? quarter
        : amount * ((1 + rate / 4) ** (1 / 3) - 1);
    const interest = each * years * (payout === "pay-quarter" ? 4 : 12);
    return {
      maturity: amount,
      interest,
      payout: each,
      simple: false,
      periods: 0,
      leftover: 0,
    };
  }
  const perYear = Number(payout);
  const simple = years < 0.5 - 1e-9;
  // The nudge keeps 2 years at 8 full quarters when the division lands a hair under.
  const periods = simple ? 0 : Math.floor(years * perYear + 1e-9);
  const leftover = Math.max(0, years - periods / perYear);
  const maturity =
    amount * (1 + rate / perYear) ** periods * (1 + rate * leftover);
  return { maturity, interest: maturity - amount, simple, periods, leftover };
};

/** Works out a recurring deposit with quarterly compounding, each instalment earning for the months it is held. */
export const recurringDeposit = (
  monthly: number,
  yearlyPercent: number,
  months: number,
): { maturity: number; paidIn: number; interest: number } => {
  const quarter = 1 + yearlyPercent / 400;
  let maturity = 0;
  for (let held = 1; held <= months; held += 1)
    maturity += monthly * quarter ** (held / 3);
  const paidIn = monthly * months;
  return { maturity, paidIn, interest: maturity - paidIn };
};

/** Returns the yearly rate that would give the same result if interest were added once a year. */
export const effectiveYield = (
  yearlyPercent: number,
  perYear: number,
): number => ((1 + yearlyPercent / 100 / perYear) ** perYear - 1) * 100;
