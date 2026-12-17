import { readNumber, roundTo } from "@/lib/money";

import type { BaseDraft } from "../_documents/types";

/** One line of pay or of deductions, exactly as typed. */
export type PayRow = { id: string; label: string; amount: string };

export type EarningRow = PayRow & {
  /** Cut for unpaid days; off for one-time pay such as overtime or a bonus. */
  prorate: boolean;
};

export type Employee = {
  name: string;
  /** Father's, mother's or spouse's name, as Form V asks. */
  guardian: string;
  code: string;
  designation: string;
  department: string;
  uan: string;
  esi: string;
  pan: string;
  account: string;
};

/** What the visitor types, exactly as typed. */
export type SlipDraft = BaseDraft & {
  employee: Employee;
  /** The month paid for, as YYYY-MM. */
  month: string;
  /** Days the monthly pay is divided by; blank means the days in the month. */
  monthDays: string;
  /** Days to pay for; blank means all of them. */
  paidDays: string;
  earnings: readonly EarningRow[];
  deductions: readonly PayRow[];
  notes: string;
};

export type SlipFigures = {
  monthDays: number;
  paidDays: number;
  /** Earned amounts, in the same order as the rows. */
  earned: readonly number[];
  deducted: readonly number[];
  gross: number;
  totalDeductions: number;
  net: number;
};

/** Returns how many days a month has; 30 when the month can't be read. */
export const daysInMonth = (month: string): number => {
  const [year, index] = month.split("-").map(Number);
  return (index && new Date(Date.UTC(year, index, 0)).getUTCDate()) || 30;
};

/** Moves a YYYY-MM month by some months. */
export const shiftMonth = (month: string, by: number): string => {
  const [year, index] = month.split("-").map(Number);
  return new Date(Date.UTC(year, index - 1 + by, 1)).toISOString().slice(0, 7);
};

/** Adds up a salary slip. Monthly pay is cut to the days paid for; one-time pay and deductions count as typed. */
export const readSlip = (draft: SlipDraft): SlipFigures => {
  const monthDays =
    readNumber(draft.monthDays).value || daysInMonth(draft.month);
  const paidDays = readNumber(draft.paidDays).value ?? monthDays;
  const share = Math.min(paidDays / monthDays, 1);
  const earned = draft.earnings.map((row) => {
    const amount = readNumber(row.amount).value ?? 0;
    return roundTo(row.prorate ? amount * share : amount);
  });
  const deducted = draft.deductions.map((row) =>
    roundTo(readNumber(row.amount).value ?? 0),
  );
  /** Adds amounts up, rounded to the paisa. */
  const sum = (values: readonly number[]): number =>
    roundTo(values.reduce((total, value) => total + value, 0));
  const gross = sum(earned);
  const totalDeductions = sum(deducted);
  return {
    monthDays,
    paidDays,
    earned,
    deducted,
    gross,
    totalDeductions,
    net: roundTo(gross - totalDeductions),
  };
};
