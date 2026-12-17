import { amountInWords } from "@/lib/amount-in-words";
import { monthText, shiftMonth, todayIso } from "@/lib/dates";
import { formatMoney, readNumber, roundTo } from "@/lib/money";
import { isPan, normalisePan } from "@/lib/pan";

import {
  BLANK_DRAFT,
  cleanBase,
  EMPTY_PARTY,
  financialYear,
  mergeShape,
  nextNumber,
  oneOf,
} from "../_documents/draft";
import type { DocumentKind } from "../_documents/kind";
import type { DocumentView } from "../_documents/types";
import { dateText, filled, partyView, textLines } from "../_documents/view";
import { RentReceiptEditor } from "./editor";
import {
  countMonths,
  listReceipts,
  MAX_MONTHS,
  METHODS,
  PAN_LIMIT,
  periodText,
  yearlyRent,
  type RentDraft,
  type RentReceipt,
} from "./logic";

/** Receipts above this amount need a revenue stamp (Indian Stamp Act, Schedule I, article 53). */
const STAMP_LIMIT = 5_000;

const BLANK: RentDraft = {
  seller: EMPTY_PARTY,
  logo: "",
  signature: "",
  signatory: "",
  accent: BLANK_DRAFT.accent,
  date: "",
  pan: "",
  tenant: "",
  property: "",
  amount: "",
  from: "",
  to: "",
  payDay: "",
  method: METHODS[0],
  transaction: "",
  number: "",
  stamp: true,
  notes: "",
};

/** Made up, like every example: a PAN with 0000 in it is never issued. */
const EXAMPLE: RentDraft = {
  ...BLANK,
  seller: {
    ...EMPTY_PARTY,
    name: "Sudha Deshmukh",
    address: "22 Vrindavan Society, Kothrud\nPune 411038",
  },
  date: "2026-12-17",
  pan: "AAAPD0000A",
  tenant: "Imran Shaikh",
  property: "Flat 304, Sai Residency, Baner, Pune 411045",
  amount: "18000",
  from: "2026-09",
  to: "2026-11",
  payDay: "5",
  number: "RR/26-27/001",
};

/** Suggests a first receipt number for a month, e.g. "RR/26-27/001". */
const firstReceiptNumber = (month: string): string =>
  `RR/${financialYear(`${month}-01`)}/001`;

/** Gives a draft its months and number when it has none: rent is usually receipted for the month just paid. */
const stamped = (draft: RentDraft, today: string): RentDraft => {
  const from = monthText(draft.from) ? draft.from : today.slice(0, 7);
  return {
    ...draft,
    date: today,
    from,
    to: monthText(draft.to) ? draft.to : from,
    number: draft.number || firstReceiptNumber(from),
  };
};

/** Rebuilds a draft from saved data, dropping anything damaged. */
const parseRent = (saved: unknown): RentDraft | undefined => {
  if (typeof saved !== "object" || saved === null) return undefined;
  const draft = cleanBase(mergeShape(BLANK, saved));
  return { ...draft, method: oneOf<string>(draft.method, METHODS, METHODS[0]) };
};

/** Writes the sentence a rent receipt is for: how much, from whom, for which home and month. */
const statementOf = (
  draft: RentDraft,
  { month }: RentReceipt,
  single: boolean,
): string => {
  const amount = roundTo(readNumber(draft.amount).value ?? 0);
  const words = amount > 0 ? amountInWords(amount) : "";
  const reference = single && draft.transaction.trim();
  return [
    `Received ${formatMoney(amount)}${words ? ` (${words})` : ""}`,
    draft.tenant.trim() && `from ${draft.tenant.trim()}`,
    `as rent for ${monthText(month)}`,
    draft.property.trim() && `for ${textLines(draft.property).join(", ")}`,
    `, paid by ${draft.method === "Other" ? "other means" : draft.method === "UPI" ? "UPI" : draft.method.toLowerCase()}`,
    reference && `(${reference})`,
  ]
    .filter(Boolean)
    .join(" ")
    .replace(" ,", ",")
    .concat(".");
};

/** Lays out the receipt for each month. */
const viewsOf = (draft: RentDraft): DocumentView[] => {
  const receipts = listReceipts(draft);
  const single = receipts.length === 1;
  const landlord = partyView("From", draft.seller, { showGst: false });
  const pan = normalisePan(draft.pan);
  return receipts.map((receipt) => ({
    title: "Rent Receipt",
    accent: draft.accent,
    logo: "",
    seller: {
      ...landlord,
      lines: [...landlord.lines, pan && `PAN: ${pan}`].filter(Boolean),
    },
    facts: filled([
      { label: "Receipt no.", value: receipt.number },
      { label: "Date", value: dateText(receipt.date) },
      { label: "Rent for", value: monthText(receipt.month) },
    ]),
    parties: [],
    banner: "",
    statement: statementOf(draft, receipt, single),
    totals: [],
    words: "",
    payment: [],
    notes: draft.notes.trim()
      ? [{ heading: "Notes", text: draft.notes.trim() }]
      : [],
    disclaimer:
      draft.method === "Cheque"
        ? "This receipt is valid once the cheque clears."
        : "",
    signature: {
      above: "",
      image: "",
      below: ["Signature of landlord", landlord.name]
        .filter(Boolean)
        .join("\n"),
      stamp: draft.stamp,
    },
    counterSign: "",
    // The same on every receipt, because it also names the file.
    footer: `Rent ${single ? "receipt" : "receipts"} ${periodText(receipts)}`,
  }));
};

/** Lists what is missing or wrong, with the reminders an employer or the tax office would raise. */
const findRentProblems = (draft: RentDraft): string[] => {
  const problems: string[] = [];
  const amount = readNumber(draft.amount);
  const day = readNumber(draft.payDay, { max: 31 });
  const months = countMonths(draft.from, draft.to);

  if (!draft.seller.name.trim()) problems.push("Add the landlord's name.");
  if (!draft.seller.address.trim())
    problems.push("Add the landlord's address.");
  if (!draft.tenant.trim()) problems.push("Add the tenant's name.");
  if (!draft.property.trim())
    problems.push("Add the address of the rented home.");
  if (!amount.value) problems.push("Add the monthly rent.");
  if (months === 0) problems.push("The last month is before the first month.");
  if (months > MAX_MONTHS)
    problems.push(
      `Only the first ${MAX_MONTHS} months are shown. Make the rest in a second file.`,
    );
  if (!day.value || day.value < 1)
    problems.push("Add the day of the month the rent was paid.");

  const today = todayIso();
  const early = listReceipts(draft).find(({ date }) => date > today);
  if (early)
    problems.push(
      `${monthText(early.month)} has a date that hasn't come yet. Make a receipt only after the rent is paid.`,
    );

  if (draft.pan.trim() && !isPan(draft.pan)) {
    problems.push(
      "Check the landlord's PAN. It has five letters, four digits and a letter.",
    );
  } else if (!draft.pan.trim() && amount.value) {
    if (yearlyRent(draft) > PAN_LIMIT)
      problems.push(
        "Add the landlord's PAN. An employee must give it when rent for the tax year is over ₹1,00,000.",
      );
    else if (amount.value * 12 > PAN_LIMIT)
      problems.push(
        "At this rent a full year comes to more than ₹1,00,000. If you claim HRA for the year, you will need the landlord's PAN.",
      );
  }
  if ((amount.value ?? 0) > STAMP_LIMIT && !draft.stamp)
    problems.push(
      "Receipts for more than ₹5,000 need a ₹1 revenue stamp. Tick the box to leave space for it.",
    );
  return problems;
};

/** Rent receipts: one for each month, sharing pages. */
export const kind: DocumentKind<RentDraft> = {
  slug: "rent-receipt-generator",
  noun: "receipt",
  example: EXAMPLE,
  dateExample: (today) => {
    const to = shiftMonth(today.slice(0, 7), -1);
    const from = shiftMonth(to, -2);
    return {
      ...EXAMPLE,
      date: today,
      from,
      to,
      number: firstReceiptNumber(from),
    };
  },
  start: (_, today) => stamped(BLANK, today),
  next: [
    {
      label: "Next month",
      build: (draft, today) => {
        const receipts = listReceipts(draft);
        const month = shiftMonth(receipts.at(-1)!.month, 1);
        return {
          ...draft,
          date: today,
          from: month,
          to: month,
          transaction: "",
          number: nextNumber(receipts.at(-1)!.number),
        };
      },
    },
  ],
  restore: (saved, today) => {
    const draft = parseRent(saved);
    return draft && stamped(draft, today);
  },
  view: (draft) => viewsOf(draft)[0],
  pages: viewsOf,
  copies: () => [""],
  problems: findRentProblems,
  Editor: RentReceiptEditor,
  ownDetails: true,
};
