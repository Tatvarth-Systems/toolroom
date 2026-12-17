import { parseDay, toIsoDate, type DayNumber } from "@/lib/dates";
import { roundTo } from "@/lib/money";

import { BANK_RATE_CHANGES, BANK_RATE_CHECKED_ON } from "./bank-rate";

/** Points the law adds to the Bank of England rate. */
export const STATUTORY_MARGIN = 8;

/** Days a business buyer has to pay when no date was agreed. */
export const DEFAULT_DAYS = 30;

const CHANGES = BANK_RATE_CHANGES.map((change) => ({
  day: parseDay(change.from)!,
  rate: change.rate as number,
}));
const CHECKED_ON = parseDay(BANK_RATE_CHECKED_ON)!;

/** First day interest can start for the built-in rates to cover it. */
export const FIRST_START_DAY = parseDay("2009-07-01")!;

/**
 * Finds the day whose Bank Rate applies: 31 December for interest that starts in January to June,
 * 30 June for interest that starts in July to December.
 */
export const referenceDay = (start: DayNumber): DayNumber => {
  const [year, month] = toIsoDate(start).split("-").map(Number);
  return parseDay(month <= 6 ? `${year - 1}-12-31` : `${year}-06-30`)!;
};

export type ReferenceRate = {
  /** The day whose Bank Rate counts. */
  day: DayNumber;
  rate: number;
  /** True when that day is after our last check, so the rate may have changed since. */
  provisional: boolean;
};

/** Looks up the Bank Rate that fixes statutory interest starting on a day; undefined before our list begins. */
export const referenceRate = (start: DayNumber): ReferenceRate | undefined => {
  if (start < FIRST_START_DAY) return undefined;
  const day = referenceDay(start);
  const { rate } = CHANGES.findLast((change) => change.day <= day)!;
  return { day, rate, provisional: day > CHECKED_ON };
};

/** Returns the fixed sum the law allows for one late payment, by the size of the debt. */
export const fixedSum = (amount: number): number => {
  if (amount < 1000) return 40;
  return amount < 10_000 ? 70 : 100;
};

export type LateInput = {
  /** Unpaid amount, with VAT. */
  amount: number;
  /** Last day the customer could pay on time. */
  dueDay: DayNumber;
  /** Day of payment, or the day to work interest out to. */
  endDay: DayNumber;
  /** Yearly rate in percent. */
  rate: number;
  addFixedSum: boolean;
};

export type LateResult = {
  daysLate: number;
  perYear: number;
  perDay: number;
  interest: number;
  fixedSum: number;
  /** Interest and fixed sum together. */
  claim: number;
  total: number;
};

/** Works out simple interest from the day after the due date, with the fixed sum when asked for. */
export const calculateLateInterest = ({
  amount,
  dueDay,
  endDay,
  rate,
  addFixedSum,
}: LateInput): LateResult => {
  const daysLate = Math.max(0, endDay - dueDay);
  const perYear = (amount * rate) / 100;
  const interest = roundTo((perYear * daysLate) / 365);
  const sum = addFixedSum && daysLate > 0 ? fixedSum(amount) : 0;
  return {
    daysLate,
    perYear,
    perDay: perYear / 365,
    interest,
    fixedSum: sum,
    claim: roundTo(interest + sum),
    total: roundTo(amount + interest + sum),
  };
};
