import { readNumber, roundTo } from "@/lib/money";

import type { BaseDraft } from "../_documents/types";

/** Paid per kilometre instead of by bill. */
export const OWN_VEHICLE = "Own vehicle";

export const CATEGORIES = [
  "Travel",
  OWN_VEHICLE,
  "Hotel",
  "Food",
  "Phone and internet",
  "Office supplies",
  "Courier",
  "Client meeting",
  "Other",
] as const;

/** One expense, exactly as typed. */
export type ExpenseRow = {
  id: string;
  date: string;
  category: string;
  details: string;
  bill: string;
  amount: string;
  /** Kilometres driven, for OWN_VEHICLE; the amount then comes from the rate. */
  km: string;
};

export type ExpenseDraft = BaseDraft & {
  employee: string;
  code: string;
  department: string;
  purpose: string;
  number: string;
  from: string;
  to: string;
  rows: readonly ExpenseRow[];
  /** Rupees for each kilometre in the employee's own vehicle. */
  kmRate: string;
  /** Money taken from the company before the trip. */
  advance: string;
  /** Where the company should send the money. */
  payTo: string;
  notes: string;
};

export type ExpenseFigures = {
  /** Amounts in the same order as the rows. */
  amounts: readonly number[];
  total: number;
  advance: number;
  /** What the company owes; below zero when the employee has to return money. */
  balance: number;
  categories: readonly { category: string; count: number; amount: number }[];
};

/** Works out one expense: the amount typed, or kilometres times the rate. */
const amountOf = (row: ExpenseRow, kmRate: number): number =>
  roundTo(
    row.category === OWN_VEHICLE
      ? (readNumber(row.km).value ?? 0) * kmRate
      : (readNumber(row.amount).value ?? 0),
  );

/** Adds up a claim by category, takes off the advance and says who owes whom. */
export const readClaim = (draft: ExpenseDraft): ExpenseFigures => {
  const kmRate = readNumber(draft.kmRate).value ?? 0;
  const amounts = draft.rows.map((row) => amountOf(row, kmRate));
  const groups = new Map<string, { count: number; amount: number }>();
  draft.rows.forEach((row, index) => {
    if (amounts[index] === 0) return;
    const group = groups.get(row.category) ?? { count: 0, amount: 0 };
    groups.set(row.category, {
      count: group.count + 1,
      amount: roundTo(group.amount + amounts[index]),
    });
  });
  const total = roundTo(amounts.reduce((sum, amount) => sum + amount, 0));
  const advance = roundTo(readNumber(draft.advance).value ?? 0);
  return {
    amounts,
    total,
    advance,
    balance: roundTo(total - advance),
    categories: [...groups].map(([category, group]) => ({
      category,
      ...group,
    })),
  };
};

/** Finds expenses typed twice: the same date, amount and bill number. Returns their positions. */
export const findRepeats = (draft: ExpenseDraft): number[] => {
  const { amounts } = readClaim(draft);
  const seen = new Set<string>();
  return draft.rows.flatMap((row, index) => {
    if (amounts[index] === 0 || !row.date) return [];
    const key = [
      row.date,
      amounts[index],
      row.category,
      row.bill.trim().toLowerCase(),
      // Two cab rides on one day can cost the same; without a bill number the details tell them apart.
      row.bill.trim() ? "" : row.details.trim().toLowerCase(),
    ].join("|");
    if (seen.has(key)) return [index];
    seen.add(key);
    return [];
  });
};
