import { daysInMonth, monthText, shiftMonth } from "@/lib/dates";
import { readNumber, roundTo } from "@/lib/money";

import { nextNumber } from "../_documents/draft";
import type { BaseDraft } from "../_documents/types";

/** Receipts made at once: a full financial year. */
export const MAX_MONTHS = 12;

/** Rent in a tax year above which an employee must give the landlord's PAN (Income-tax Rules 2026, rule 205, and Form 124). */
export const PAN_LIMIT = 100_000;

export const METHODS = [
  "UPI",
  "Bank transfer",
  "Cash",
  "Cheque",
  "Other",
] as const;

/** What the visitor types, exactly as typed. The landlord is the draft's `seller`, since the receipt is theirs. */
export type RentDraft = BaseDraft & {
  /** The landlord's PAN. */
  pan: string;
  tenant: string;
  /** Address of the rented home. */
  property: string;
  /** Rent for one month. */
  amount: string;
  /** First and last month covered, as YYYY-MM. */
  from: string;
  to: string;
  /** Day of the month the rent was paid. */
  payDay: string;
  method: string;
  /** UTR or cheque number; only used when there is one receipt. */
  transaction: string;
  /** Number of the first receipt; the rest follow on. */
  number: string;
  stamp: boolean;
  notes: string;
};

export type RentReceipt = {
  month: string;
  number: string;
  /** Date of the receipt as YYYY-MM-DD, or blank when the day isn't known. */
  date: string;
};

/** Counts months from one to another, both included; 0 when the last is before the first. */
export const countMonths = (from: string, to: string): number => {
  /** Turns YYYY-MM into a running count of months. */
  const index = (month: string): number => {
    const [year, number] = month.split("-").map(Number);
    return year * 12 + number;
  };
  return Math.max(0, index(to) - index(from) + 1);
};

/** Returns the April and March around a month. */
export const financialYearOf = (
  month: string,
): { from: string; to: string } => {
  const [year, number] = month.split("-").map(Number);
  const start = `${number >= 4 ? year : year - 1}-04`;
  return { from: start, to: shiftMonth(start, MAX_MONTHS - 1) };
};

/** Lists one receipt for each month, dated the day rent was paid, or the last day of a shorter month. */
export const listReceipts = (draft: RentDraft): RentReceipt[] => {
  const count = Math.min(
    MAX_MONTHS,
    Math.max(1, countMonths(draft.from, draft.to)),
  );
  const day = readNumber(draft.payDay).value ?? 0;
  const receipts: RentReceipt[] = [];
  let number = draft.number.trim();
  for (let index = 0; index < count; index++) {
    const month = shiftMonth(draft.from, index);
    const paid = Math.min(Math.floor(day), daysInMonth(month));
    receipts.push({
      month,
      number,
      date: paid >= 1 ? `${month}-${String(paid).padStart(2, "0")}` : "",
    });
    number = nextNumber(number);
  }
  return receipts;
};

/** Returns the most rent these receipts show in any one financial year. */
export const yearlyRent = (draft: RentDraft): number => {
  const rent = readNumber(draft.amount).value ?? 0;
  const perYear = new Map<string, number>();
  for (const { month } of listReceipts(draft)) {
    const { from } = financialYearOf(month);
    perYear.set(from, (perYear.get(from) ?? 0) + rent);
  }
  return roundTo(Math.max(0, ...perYear.values()));
};

/** Writes the months covered, e.g. "April 2026 to March 2027". */
export const periodText = (receipts: readonly RentReceipt[]): string =>
  [...new Set([receipts[0], receipts.at(-1)!].map(({ month }) => month))]
    .map(monthText)
    .join(" to ");
