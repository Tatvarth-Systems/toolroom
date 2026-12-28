import { parseDay, type DayNumber } from "@/lib/dates";
import { parseDateLoose } from "@/tools/data/_table/dates";

import { readPaise, type FieldSpec } from "../_match/columns";
import type { LaidOut } from "../_match/use-side";

const DATE: FieldSpec = {
  id: "date",
  label: "Date",
  patterns: [
    /(txn|transaction|tran|trans|posting).*date/,
    /^date|(voucher|vch) date/,
    /date/,
  ],
};
const TEXT: FieldSpec = {
  id: "text",
  label: "Description",
  patterns: [
    /narration|description|particular|remark|details/,
    /party|name|payee/,
  ],
};
const REFERENCE: FieldSpec = {
  id: "reference",
  label: "Cheque or reference number",
  patterns: [
    /cheque|chq|check no|instrument|utr/,
    /ref|(voucher|vch|transaction|txn) (no|num|id)/,
  ],
};
const DIRECTION: FieldSpec = {
  id: "direction",
  label: "Dr or Cr, for a single amount column",
  patterns: [
    /(dr|debit)\s*[/|-]\s*(cr|credit)|(cr|credit)\s*[/|-]\s*(dr|debit)/,
    /^type$|^dr cr$/,
  ],
};
const AMOUNT: FieldSpec = {
  id: "amount",
  label: "Amount, if there is only one column",
  patterns: [/^(?!.*balance).*amount/],
};

/** Columns of a bank statement: a debit is money going out. */
export const BANK_FIELDS: readonly FieldSpec[] = [
  DATE,
  DIRECTION,
  {
    id: "out",
    label: "Money out",
    patterns: [/withdraw|debit|paid out|^dr\b/],
  },
  { id: "in", label: "Money in", patterns: [/deposit|credit|paid in|^cr\b/] },
  REFERENCE,
  TEXT,
  AMOUNT,
];

/** Columns of a bank ledger in the books, where a debit is money coming in. */
export const BOOK_FIELDS: readonly FieldSpec[] = [
  DATE,
  DIRECTION,
  {
    id: "in",
    label: "Money in",
    patterns: [/receipt|received|deposit|debit|money in|^dr\b/],
  },
  {
    id: "out",
    label: "Money out",
    patterns: [/payment|paid|withdraw|credit|money out|^cr\b/],
  },
  REFERENCE,
  TEXT,
  AMOUNT,
];

export type Entry = {
  day: DayNumber;
  text: string;
  reference: string;
  /** Paise; below zero for money going out. */
  amount: number;
};

export type EntryList = { entries: Entry[]; skipped: number; missing?: string };

/** Rows that show a balance or a total, not a payment. */
const NOT_AN_ENTRY =
  /^(?:(?:to|by)\s+)?(?:(?:opening|closing)\s+bal|balance\s+[bc]\/|(?:brought|carried) (?:forward|down)|(?:grand )?total)/i;

/** Reads the entries of one side. In the books a debit means money in. */
export const readEntries = (
  used: readonly LaidOut[],
  side: "bank" | "books",
): EntryList => {
  if (!used.length) return { entries: [], skipped: 0 };
  const { columns, firstRow } = used[0].layout;
  /** Tells if a field has a column. */
  const has = (id: string) => (columns[id] ?? -1) >= 0;
  const lacking = [
    ...(has("date") ? [] : ["Date"]),
    ...(has("in") || has("out") || has("amount")
      ? []
      : ["Money in and Money out, or Amount"]),
  ];
  if (lacking.length)
    return {
      entries: [],
      skipped: 0,
      missing: `Choose the column for: ${lacking.join("; ")}`,
    };
  const entries: Entry[] = [];
  let skipped = 0;
  for (const row of used[0].sheet.rows.slice(firstRow)) {
    /** Returns the cell of a field. */
    const cell = (id: string) => row[columns[id] ?? -1]?.trim() ?? "";
    if (NOT_AN_ENTRY.test(cell("text"))) continue;
    let amount: number;
    if (has("in") || has("out"))
      amount =
        Math.abs(readPaise(cell("in")) ?? 0) -
        Math.abs(readPaise(cell("out")) ?? 0);
    else {
      amount = readPaise(cell("amount")) ?? 0;
      const sign =
        cell("direction") || (/(?:cr|dr)\.?$/i.exec(cell("amount"))?.[0] ?? "");
      if (/^(?:c|dep|in\b|rec)/i.test(sign))
        amount =
          Math.abs(amount) * (side === "bank" || !/^c/i.test(sign) ? 1 : -1);
      else if (/^(?:d|w|out|pay)/i.test(sign))
        amount =
          Math.abs(amount) * (side === "books" && /^d/i.test(sign) ? 1 : -1);
    }
    if (!amount) continue;
    const day = parseDay(parseDateLoose(cell("date"))?.slice(0, 10) ?? "");
    if (day === undefined) {
      skipped += 1;
      continue;
    }
    entries.push({
      day,
      text: cell("text"),
      reference: cell("reference"),
      amount,
    });
  }
  return {
    entries,
    skipped,
    ...(!entries.length && {
      missing: "No row has a date and an amount. Check the columns below",
    }),
  };
};

export type BankStatus = "matched" | "check" | "bank-only" | "books-only";

export type BankMatch = {
  status: BankStatus;
  bank: Entry[];
  books: Entry[];
  why: string;
};

/** Finds numbers long enough to be a cheque or transfer number. */
const tokensOf = ({ reference, text }: Entry): string[] => [
  ...new Set(
    (`${reference} ${text}`.match(/\d{5,}/g) ?? [])
      .map((token) => token.replace(/^0+/, ""))
      .filter((token) => token.length >= 4),
  ),
];

/** Largest number of entries that together can make up one entry on the other side. */
const MOST_PARTS = 4;
const MOST_CANDIDATES = 14;

/** Finds two to four entries that add up to an amount. */
const findParts = (target: number, entries: readonly Entry[]) => {
  /** Tries to complete a sum with the entries from an index on. */
  const search = (
    left: number,
    from: number,
    chosen: readonly Entry[],
  ): readonly Entry[] | undefined => {
    if (left === 0 && chosen.length > 1) return chosen;
    if (chosen.length === MOST_PARTS) return undefined;
    for (let index = from; index < entries.length; index += 1) {
      const { amount } = entries[index];
      if (Math.abs(amount) > Math.abs(left)) continue;
      const found = search(left - amount, index + 1, [
        ...chosen,
        entries[index],
      ]);
      if (found) return found;
    }
    return undefined;
  };
  return search(target, 0, []);
};

/** Matches a bank statement with the books, allowing some days for cheques and transfers to clear. */
export const matchBank = (
  bank: readonly Entry[],
  books: readonly Entry[],
  days: number,
): BankMatch[] => {
  const matches: BankMatch[] = [];
  const openBank = new Set(bank);
  const openBooks = new Set(books);
  /** Settles entries that belong together. */
  const settle = (
    status: BankStatus,
    fromBank: readonly Entry[],
    fromBooks: readonly Entry[],
    why: string,
  ) => {
    fromBank.forEach((entry) => openBank.delete(entry));
    fromBooks.forEach((entry) => openBooks.delete(entry));
    matches.push({ status, bank: [...fromBank], books: [...fromBooks], why });
  };
  const byToken = new Map<string, Entry[]>();
  for (const entry of books)
    for (const token of tokensOf(entry))
      byToken.set(token, [...(byToken.get(token) ?? []), entry]);
  /** Lists open book entries that share a number with a bank entry. */
  const sharing = (entry: Entry) =>
    tokensOf(entry)
      .flatMap((token) => byToken.get(token) ?? [])
      .filter((own) => openBooks.has(own));

  for (const entry of bank) {
    const own = sharing(entry).find(({ amount }) => amount === entry.amount);
    if (own) settle("matched", [entry], [own], "Same amount and number");
  }

  // The same amount within the days allowed, the nearest dates first over the whole list.
  const byAmount = new Map<number, Entry[]>();
  for (const own of openBooks)
    byAmount.set(own.amount, [...(byAmount.get(own.amount) ?? []), own]);
  const near = [...openBank]
    .flatMap((entry) =>
      (byAmount.get(entry.amount) ?? []).map((own) => ({
        entry,
        own,
        gap: Math.abs(entry.day - own.day),
      })),
    )
    .filter(({ gap }) => gap <= days)
    .toSorted((a, b) => a.gap - b.gap);
  for (const { entry, own, gap } of near)
    if (openBank.has(entry) && openBooks.has(own))
      settle(
        "matched",
        [entry],
        [own],
        gap === 0
          ? "Same amount and day"
          : `Same amount, ${gap} day${gap === 1 ? "" : "s"} apart`,
      );

  for (const entry of [...openBank]) {
    const own = sharing(entry).find(
      ({ amount }) => Math.sign(amount) === Math.sign(entry.amount),
    );
    if (own)
      settle("check", [entry], [own], "Same number, but the amount differs");
  }

  /** Lists open entries near a day in the same direction, nearest first. */
  const around = (open: ReadonlySet<Entry>, target: Entry) =>
    [...open]
      .filter(
        ({ day, amount }) =>
          Math.abs(day - target.day) <= days &&
          Math.sign(amount) === Math.sign(target.amount),
      )
      .toSorted(
        (a, b) => Math.abs(a.day - target.day) - Math.abs(b.day - target.day),
      )
      .slice(0, MOST_CANDIDATES);
  for (const entry of [...openBank]) {
    const parts = findParts(entry.amount, around(openBooks, entry));
    if (parts)
      settle(
        "check",
        [entry],
        parts,
        `${parts.length} entries in your books add up to it`,
      );
  }
  for (const own of [...openBooks]) {
    const parts = findParts(own.amount, around(openBank, own));
    if (parts)
      settle(
        "check",
        parts,
        [own],
        `${parts.length} bank entries add up to it`,
      );
  }

  for (const entry of openBank)
    matches.push({
      status: "bank-only",
      bank: [entry],
      books: [],
      why: "Not in your books",
    });
  for (const own of openBooks)
    matches.push({
      status: "books-only",
      bank: [],
      books: [own],
      why: "Not in the statement",
    });
  return matches;
};

/** Adds up the money in or out of the open entries on one side. */
const total = (
  matches: readonly BankMatch[],
  status: "bank-only" | "books-only",
  sign: 1 | -1,
): number =>
  matches
    .filter((match) => match.status === status)
    .flatMap((match) => (status === "bank-only" ? match.bank : match.books))
    .filter(({ amount }) => Math.sign(amount) === sign)
    .reduce((sum, { amount }) => sum + Math.abs(amount), 0);

/** Writes the reconciliation statement from the balance in the books to the one at the bank, in paise. */
export const statement = (
  matches: readonly BankMatch[],
  bookBalance: number,
) => {
  const uncleared = total(matches, "books-only", -1);
  const inTransit = total(matches, "books-only", 1);
  const bankCredits = total(matches, "bank-only", 1);
  const bankDebits = total(matches, "bank-only", -1);
  /** Adds up entries. */
  const sum = (entries: readonly Entry[]) =>
    entries.reduce((all, { amount }) => all + amount, 0);
  const differences = matches
    .filter(({ status }) => status === "check")
    .reduce((all, { bank, books }) => all + sum(bank) - sum(books), 0);
  return {
    uncleared,
    inTransit,
    bankCredits,
    bankDebits,
    differences,
    expected:
      bookBalance +
      uncleared -
      inTransit +
      bankCredits -
      bankDebits +
      differences,
  };
};
