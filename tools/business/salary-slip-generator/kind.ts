import { amountInWords } from "@/lib/amount-in-words";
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
  mergeShape,
  parseRows,
} from "../_documents/draft";
import type { DocumentKind } from "../_documents/kind";
import { dateText, filled, partyView, withShares } from "../_documents/view";
import { config as invoice } from "../gst-invoice-generator/config";
import { SlipEditor } from "./editor";
import {
  readSlip,
  shiftMonth,
  type EarningRow,
  type Employee,
  type PayRow,
  type SlipDraft,
} from "./logic";

const EMPTY_EMPLOYEE: Employee = {
  name: "",
  guardian: "",
  code: "",
  designation: "",
  department: "",
  uan: "",
  esi: "",
  pan: "",
  account: "",
};

const EMPTY_EARNING: EarningRow = {
  id: "1",
  label: "",
  amount: "",
  prorate: true,
};

const EMPTY_DEDUCTION: PayRow = { id: "1", label: "", amount: "" };

const BLANK: SlipDraft = {
  seller: EMPTY_PARTY,
  logo: "",
  signature: "",
  signatory: "",
  accent: BLANK_DRAFT.accent,
  date: "",
  employee: EMPTY_EMPLOYEE,
  month: "",
  monthDays: "",
  paidDays: "",
  earnings: [
    { id: "1", label: "Basic pay", amount: "", prorate: true },
    { id: "2", label: "Dearness allowance", amount: "", prorate: true },
    { id: "3", label: "House rent allowance", amount: "", prorate: true },
    { id: "4", label: "Other allowances", amount: "", prorate: true },
    { id: "5", label: "Overtime", amount: "", prorate: false },
  ],
  deductions: [
    { id: "1", label: "Provident fund (PF)", amount: "" },
    { id: "2", label: "ESI", amount: "" },
    { id: "3", label: "Professional tax", amount: "" },
    { id: "4", label: "Income tax (TDS)", amount: "" },
  ],
  notes: "",
};

const EXAMPLE: SlipDraft = {
  ...BLANK,
  seller: invoice.example.seller,
  signatory: "Proprietor",
  date: "2026-12-01",
  month: "2026-11",
  monthDays: "30",
  paidDays: "28",
  employee: {
    name: "Asha Kulkarni",
    guardian: "Vijay Kulkarni",
    code: "KPW-07",
    designation: "Machine operator",
    department: "Printing",
    uan: "000000000000",
    esi: "",
    pan: "",
    account: "XXXXXX0000",
  },
  earnings: [
    { id: "1", label: "Basic pay", amount: "15000", prorate: true },
    { id: "2", label: "Dearness allowance", amount: "3000", prorate: true },
    { id: "3", label: "House rent allowance", amount: "6000", prorate: true },
    { id: "4", label: "Overtime", amount: "1200", prorate: false },
  ],
  deductions: [
    { id: "1", label: "Provident fund (PF)", amount: "2016" },
    { id: "2", label: "Salary advance", amount: "1000" },
  ],
};

/** Returns the month before a date: pay is usually written up once the month is over. */
const monthBefore = (today: string): string =>
  shiftMonth(today.slice(0, 7), -1);

/** Writes a month for reading, e.g. "November 2026"; blank when there is none. */
export const monthText = (month: string): string =>
  /^\d{4}-\d{2}$/.test(month)
    ? new Intl.DateTimeFormat("en-IN", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(`${month}-01T00:00:00Z`))
    : "";

/** Clears the amounts of some rows but keeps their names. */
const clearRows = <R extends PayRow>(
  rows: readonly R[],
  when: (row: R) => boolean = () => true,
): R[] => rows.map((row) => (when(row) ? { ...row, amount: "" } : row));

/** Rebuilds a salary slip from saved data, dropping anything damaged. */
export const parseSlip = (
  saved: unknown,
  today: string,
): SlipDraft | undefined => {
  if (typeof saved !== "object" || saved === null) return undefined;
  const draft = cleanBase(mergeShape(BLANK, saved));
  const rows = saved as { earnings?: unknown; deductions?: unknown };
  const earnings = parseRows(EMPTY_EARNING, rows.earnings);
  return {
    ...draft,
    date: draft.date || today,
    month: monthText(draft.month) ? draft.month : monthBefore(today),
    earnings: earnings.length > 0 ? earnings : BLANK.earnings,
    deductions: Array.isArray(rows.deductions)
      ? parseRows(EMPTY_DEDUCTION, rows.deductions)
      : BLANK.deductions,
  };
};

/** Lists what is missing or looks wrong, following Form V and the Code on Wages. */
const findSlipProblems = (draft: SlipDraft): string[] => {
  const problems: string[] = [];
  const { monthDays, paidDays, gross, totalDeductions, net } = readSlip(draft);
  if (!draft.seller.name.trim()) problems.push("Add your business name.");
  if (!draft.seller.address.trim()) problems.push("Add your address.");
  if (!draft.employee.name.trim()) problems.push("Add the employee's name.");
  if (!draft.employee.designation.trim())
    problems.push("Add the employee's designation.");
  if (!draft.date) problems.push("Add the date of issue.");
  if (gross === 0) problems.push("Add what the employee earned.");
  if (paidDays > monthDays)
    problems.push("The days paid for are more than the days in the month.");
  for (const row of [...draft.earnings, ...draft.deductions]) {
    const { value, error } = readNumber(row.amount);
    if (error) problems.push(`Check the amount of ${row.label || "a row"}.`);
    if (value && !row.label.trim())
      problems.push("Name every row that has an amount.");
  }
  if (net < 0) {
    problems.push("The deductions are more than the pay.");
  } else if (gross > 0 && totalDeductions > gross / 2) {
    problems.push(
      "Deductions are over half the pay. The Code on Wages caps them at 50% of wages.",
    );
  }
  return [...new Set(problems)];
};

/** Formats rupees with paise. */
const money = (value: number): string =>
  formatMoney(value, "INR", { fixed: true });

/** Salary slips with the details Form V of the central wage rules asks for. */
export const kind: DocumentKind<SlipDraft> = {
  slug: "salary-slip-generator",
  noun: "salary slip",
  example: EXAMPLE,
  dateExample: (today) => ({
    ...EXAMPLE,
    date: today,
    month: monthBefore(today),
  }),
  start: (_, today) => ({ ...BLANK, date: today, month: monthBefore(today) }),
  next: [
    {
      label: "Next employee",
      build: (draft, today) => ({
        ...draft,
        date: today,
        employee: EMPTY_EMPLOYEE,
        paidDays: "",
        earnings: clearRows(draft.earnings),
        deductions: clearRows(draft.deductions),
        notes: "",
      }),
    },
    {
      label: "Next month",
      build: (draft, today) => ({
        ...draft,
        date: today,
        month: shiftMonth(draft.month, 1),
        paidDays: "",
        // Overtime and other one-time pay belongs to the month it was earned in.
        earnings: clearRows(draft.earnings, (row) => !row.prorate),
      }),
    },
  ],
  restore: parseSlip,
  view: (draft) => {
    const { employee } = draft;
    const figures = readSlip(draft);
    const seller = partyView("From", draft.seller, { showGst: false });
    const title = "Salary Slip";
    const earnings = draft.earnings
      .map((row, index) => ({
        label: row.label.trim(),
        // One-time pay has no monthly rate.
        rate: row.prorate
          ? formatAmount(readNumber(row.amount).value ?? 0)
          : "–",
        amount: figures.earned[index],
      }))
      .filter((row) => row.amount > 0);
    const deductions = draft.deductions
      .map((row, index) => ({
        label: row.label.trim(),
        amount: figures.deducted[index],
      }))
      .filter((row) => row.amount > 0);
    const rows = Array.from(
      { length: Math.max(earnings.length, deductions.length, 1) },
      (_, index) => {
        const earning = earnings[index];
        const deduction = deductions[index];
        return {
          earning: earning?.label ?? "",
          rate: earning?.rate ?? "",
          earned: earning ? formatAmount(earning.amount) : "",
          deduction: deduction?.label ?? "",
          deducted: deduction ? formatAmount(deduction.amount) : "",
        };
      },
    );
    /** Writes "Label: value", or nothing when the value is blank. */
    const line = (label: string, value: string): string =>
      value.trim() && `${label}: ${value.trim()}`;

    return {
      title,
      accent: draft.accent,
      logo: draft.logo,
      seller,
      facts: filled([
        { label: "Pay period", value: monthText(draft.month) },
        { label: "Date of issue", value: dateText(draft.date) },
        {
          label: "Days paid",
          value: `${formatNumber(figures.paidDays, 2)} of ${formatNumber(figures.monthDays, 2)}`,
        },
      ]),
      parties: [
        {
          heading: "Employee",
          name: employee.name.trim(),
          lines: [
            line("Designation", employee.designation),
            line("Department", employee.department),
            line("Employee ID", employee.code),
            line("Father, mother or spouse", employee.guardian),
          ].filter(Boolean),
        },
        {
          heading: "Account details",
          name: "",
          lines: [
            line("UAN", employee.uan),
            line("ESI number", employee.esi),
            line("PAN", employee.pan.toUpperCase()),
            line("Bank account", employee.account),
          ].filter(Boolean),
        },
      ].filter((party) => party.name || party.lines.length > 0),
      banner: "",
      items: {
        label: "Earnings and deductions",
        columns: withShares([
          { key: "earning", label: "Earnings", align: "left", width: 26 },
          { key: "rate", label: "Monthly rate", align: "right", width: 17 },
          { key: "earned", label: "Earned", align: "right", width: 16 },
          { key: "deduction", label: "Deductions", align: "left", width: 25 },
          { key: "deducted", label: "Amount", align: "right", width: 16 },
        ]),
        rows,
      },
      totals: [
        { label: "Gross pay", value: money(figures.gross) },
        { label: "Total deductions", value: money(figures.totalDeductions) },
        { label: "Net pay", value: money(figures.net), strong: true },
      ],
      words: figures.net > 0 ? (amountInWords(figures.net) ?? "") : "",
      payment: [],
      notes: draft.notes.trim()
        ? [{ heading: "Notes", text: draft.notes.trim() }]
        : [],
      disclaimer: "",
      signature: {
        above: seller.name && `For ${seller.name}`,
        image: draft.signature,
        below: draft.signatory.trim() || "Authorised signatory",
      },
      counterSign: "",
      footer: [title, employee.name.trim(), monthText(draft.month)]
        .filter(Boolean)
        .join(" "),
    };
  },
  copies: () => [""],
  problems: findSlipProblems,
  Editor: SlipEditor,
};
