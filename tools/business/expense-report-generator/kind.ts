import { amountInWords } from "@/lib/amount-in-words";
import { parseDay, todayIso, toIsoDate } from "@/lib/dates";
import {
  formatAmount,
  formatMoney,
  formatNumber,
  readNumber,
} from "@/lib/money";

import {
  BLANK_DRAFT,
  cleanBase,
  EMPTY_PARTY,
  firstNumber,
  mergeShape,
  nextNumber,
  oneOf,
  parseRows,
} from "../_documents/draft";
import type { DocumentKind } from "../_documents/kind";
import type { DocumentView, ViewTotal } from "../_documents/types";
import {
  dateText,
  filled,
  partyView,
  textLines,
  withShares,
} from "../_documents/view";
import { config as invoice } from "../gst-invoice-generator/config";
import { ExpenseEditor } from "./editor";
import {
  CATEGORIES,
  findRepeats,
  OWN_VEHICLE,
  readClaim,
  type ExpenseDraft,
  type ExpenseFigures,
  type ExpenseRow,
} from "./logic";

const PREFIX = "EXP";

const EMPTY_ROW: ExpenseRow = {
  id: "1",
  date: "",
  category: CATEGORIES[0],
  details: "",
  bill: "",
  amount: "",
  km: "",
};

const BLANK: ExpenseDraft = {
  seller: EMPTY_PARTY,
  logo: "",
  signature: "",
  signatory: "",
  accent: BLANK_DRAFT.accent,
  date: "",
  employee: "",
  code: "",
  department: "",
  purpose: "",
  number: "",
  from: "",
  to: "",
  rows: [EMPTY_ROW],
  kmRate: "",
  advance: "",
  payTo: "",
  notes: "",
};

const EXAMPLE: ExpenseDraft = {
  ...BLANK,
  seller: {
    ...EMPTY_PARTY,
    name: invoice.example.seller.name,
    address: invoice.example.seller.address,
  },
  date: "2026-12-17",
  employee: "Neha Kulkarni",
  code: "KP-014",
  department: "Sales",
  purpose: "Customer visits in Nashik and Sinnar",
  number: "EXP/26-27/001",
  from: "2026-12-14",
  to: "2026-12-15",
  rows: [
    {
      id: "1",
      date: "2026-12-14",
      category: OWN_VEHICLE,
      details: "Pune to Nashik, own car",
      bill: "",
      amount: "",
      km: "212",
    },
    {
      id: "2",
      date: "2026-12-14",
      category: "Hotel",
      details: "One night, Nashik",
      bill: "H-2291",
      amount: "2464",
      km: "",
    },
    {
      id: "3",
      date: "2026-12-14",
      category: "Food",
      details: "Dinner",
      bill: "784",
      amount: "420",
      km: "",
    },
    {
      id: "4",
      date: "2026-12-15",
      category: "Travel",
      details: "Toll, both ways",
      bill: "FASTag statement",
      amount: "610",
      km: "",
    },
    {
      id: "5",
      date: "2026-12-15",
      category: OWN_VEHICLE,
      details: "Nashik to Pune through Sinnar",
      bill: "",
      amount: "",
      km: "238",
    },
  ],
  kmRate: "10",
  advance: "5000",
};

/** Dates and numbers a claim that has none. */
const stamped = (draft: ExpenseDraft, today: string): ExpenseDraft => ({
  ...draft,
  date: draft.date || today,
  number: draft.number || firstNumber(PREFIX, today),
});

/** Rebuilds a claim from saved data, dropping anything damaged. */
const parseClaim = (saved: unknown): ExpenseDraft | undefined => {
  if (typeof saved !== "object" || saved === null) return undefined;
  const rows = parseRows(EMPTY_ROW, (saved as { rows?: unknown }).rows).map(
    (row) => ({
      ...row,
      category: oneOf<string>(row.category, CATEGORIES, "Other"),
    }),
  );
  return {
    ...cleanBase(mergeShape(BLANK, saved)),
    rows: rows.length > 0 ? rows : BLANK.rows,
  };
};

/** Lists the total, the advance and who owes whom. */
const totalsOf = ({ total, advance, balance }: ExpenseFigures): ViewTotal[] => {
  /** Formats rupees with paise. */
  const money = (value: number): string =>
    formatMoney(value, "INR", { fixed: true });
  if (advance === 0)
    return [{ label: "Total to be paid", value: money(total), strong: true }];
  return [
    { label: "Total spent", value: money(total) },
    { label: "Advance taken", value: money(advance) },
    {
      label: balance < 0 ? "To be returned" : "To be paid",
      value: money(Math.abs(balance)),
      strong: true,
    },
  ];
};

/** Lays the claim out with every expense, and totals by category when there is more than one. */
const viewOf = (draft: ExpenseDraft): DocumentView => {
  const figures = readClaim(draft);
  const { amounts, balance, categories } = figures;
  const kmRate = readNumber(draft.kmRate).value ?? 0;
  const period = [draft.from, draft.to].map(dateText).filter(Boolean);
  const hasBill = draft.rows.some((row) => row.bill.trim());
  const owed = balance !== 0 && amountInWords(Math.abs(balance));
  return {
    title: "Expense Claim",
    accent: draft.accent,
    logo: draft.logo,
    seller: partyView("From", draft.seller, { showGst: false }),
    facts: filled([
      { label: "Number", value: draft.number },
      { label: "Date", value: dateText(draft.date) },
      { label: "Period", value: [...new Set(period)].join(" to ") },
    ]),
    parties: [
      {
        heading: "Claimed by",
        name: draft.employee.trim(),
        lines: [
          draft.code.trim() && `Employee ID: ${draft.code.trim()}`,
          draft.department.trim(),
        ].filter(Boolean),
      },
      ...(draft.purpose.trim()
        ? [{ heading: "Purpose", name: "", lines: textLines(draft.purpose) }]
        : []),
    ],
    banner: "",
    items: {
      label: "Expenses",
      columns: withShares([
        { key: "date", label: "Date", align: "left", width: 15 },
        { key: "category", label: "Category", align: "left", width: 18 },
        { key: "item", label: "Details", align: "left", width: 34 },
        ...(hasBill
          ? ([
              { key: "bill", label: "Bill no.", align: "left", width: 16 },
            ] as const)
          : []),
        { key: "amount", label: "Amount (₹)", align: "right", width: 17 },
      ]),
      rows: draft.rows.map((row, index) => ({
        date: dateText(row.date) || "–",
        category: row.category,
        item: row.details.trim(),
        details:
          row.category === OWN_VEHICLE && amounts[index] > 0
            ? `${formatNumber(readNumber(row.km).value ?? 0, 1)} km × ${formatMoney(kmRate)}`
            : "",
        bill: row.bill.trim() || "–",
        amount: formatAmount(amounts[index]),
      })),
    },
    totals: totalsOf(figures),
    words: owed || "",
    taxTable:
      categories.length > 1
        ? {
            label: "Total by category",
            columns: withShares([
              { key: "category", label: "Category", align: "left", width: 50 },
              { key: "count", label: "Entries", align: "right", width: 20 },
              {
                key: "amount",
                label: "Amount (₹)",
                align: "right",
                width: 30,
              },
            ]),
            rows: categories.map(({ category, count, amount }) => ({
              category,
              count: String(count),
              amount: formatAmount(amount),
            })),
          }
        : undefined,
    payment:
      balance > 0 ? filled([{ label: "UPI or bank", value: draft.payTo }]) : [],
    notes: draft.notes.trim()
      ? [{ heading: "Notes", text: draft.notes.trim() }]
      : [],
    disclaimer: "",
    signature: {
      above: "",
      image: draft.signature,
      below: ["Signature of employee", draft.employee.trim()]
        .filter(Boolean)
        .join("\n"),
    },
    counterSign: "Approved by",
    footer: ["Expense claim", draft.number.trim(), draft.employee.trim()]
      .filter(Boolean)
      .join(" "),
  };
};

/** Lists what would make an accounts team send the claim back. */
const findClaimProblems = (draft: ExpenseDraft): string[] => {
  const problems: string[] = [];
  const { amounts } = readClaim(draft);
  const today = todayIso();

  if (!draft.seller.name.trim()) problems.push("Add the company's name.");
  if (!draft.employee.trim()) problems.push("Add your name.");
  if (!draft.purpose.trim()) problems.push("Say what the expenses were for.");
  if (!draft.date) problems.push("Add the date of the claim.");
  if (draft.from && draft.to && draft.to < draft.from)
    problems.push("The period ends before it starts.");
  if (
    draft.rows.some((row) => row.category === OWN_VEHICLE) &&
    !readNumber(draft.kmRate).value
  )
    problems.push("Add your company's rate per km for your own vehicle.");

  draft.rows.forEach((row, index) => {
    const name = row.details.trim() || `Expense ${index + 1}`;
    const own = row.category === OWN_VEHICLE;
    if (!row.details.trim()) problems.push(`Describe expense ${index + 1}.`);
    if (!row.date) problems.push(`Add the date of ${name}.`);
    else if (row.date > today) problems.push(`${name} has a future date.`);
    else if (
      (draft.from && row.date < draft.from) ||
      (draft.to && row.date > draft.to)
    )
      problems.push(`${name} is outside the period of the claim.`);
    if (own ? !readNumber(row.km).value : amounts[index] === 0)
      problems.push(`Add the ${own ? "kilometres" : "amount"} of ${name}.`);
  });
  for (const index of findRepeats(draft))
    problems.push(`Expense ${index + 1} looks like one you already added.`);

  const unbilled = draft.rows.filter(
    (row, index) =>
      row.category !== OWN_VEHICLE && amounts[index] > 0 && !row.bill.trim(),
  ).length;
  if (unbilled > 0)
    problems.push(
      unbilled === 1
        ? "One expense has no bill number. Attach the bill, or note why there isn't one."
        : `${unbilled} expenses have no bill number. Attach the bills, or note why there aren't any.`,
    );
  return problems;
};

/** Employee expense claims, with own-vehicle travel and an advance taken off. */
export const kind: DocumentKind<ExpenseDraft> = {
  slug: "expense-report-generator",
  noun: "claim",
  example: EXAMPLE,
  dateExample: (today) => {
    const by = (parseDay(today) ?? 0) - (parseDay(EXAMPLE.date) ?? 0);
    /** Moves a date of the example as far as the claim itself has moved. */
    const shift = (iso: string): string => toIsoDate((parseDay(iso) ?? 0) + by);
    return {
      ...EXAMPLE,
      date: today,
      number: firstNumber(PREFIX, today),
      from: shift(EXAMPLE.from),
      to: shift(EXAMPLE.to),
      rows: EXAMPLE.rows.map((row) => ({ ...row, date: shift(row.date) })),
    };
  },
  start: (_, today) => stamped(BLANK, today),
  next: [
    {
      label: "Next claim",
      build: (draft, today) => ({
        ...BLANK,
        seller: draft.seller,
        logo: draft.logo,
        signature: draft.signature,
        accent: draft.accent,
        employee: draft.employee,
        code: draft.code,
        department: draft.department,
        kmRate: draft.kmRate,
        payTo: draft.payTo,
        number: nextNumber(draft.number),
        date: today,
      }),
    },
  ],
  restore: (saved, today) => {
    const draft = parseClaim(saved);
    return draft && stamped(draft, today);
  },
  view: viewOf,
  copies: () => [""],
  problems: findClaimProblems,
  Editor: ExpenseEditor,
  ownDetails: true,
};
