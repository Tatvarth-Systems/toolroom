import { amountInWords } from "@/lib/amount-in-words";
import { checkGstin } from "@/lib/gstin";
import { formatAmount, formatMoney, formatNumber, roundTo } from "@/lib/money";

import {
  BLANK_DRAFT,
  cleanBase,
  EMPTY_PARTY,
  firstNumber,
  mergeShape,
  nextNumber,
  oneOf,
} from "../_documents/draft";
import type { Conversion, DocumentKind } from "../_documents/kind";
import { loadSaved } from "../_documents/storage";
import { computeTotals, stateTaxName } from "../_documents/totals";
import type { DocumentDraft, ViewTotal } from "../_documents/types";
import {
  dateText,
  filled,
  partyView,
  stateText,
  withShares,
} from "../_documents/view";
import { config as invoice } from "../gst-invoice-generator/config";
import { ReceiptEditor } from "./editor";
import {
  METHODS,
  PLACE_UNKNOWN,
  readReceipt,
  type ReceiptDraft,
  type ReceiptFigures,
} from "./logic";

const SLUG = "payment-receipt-generator";
const PREFIX = "RC";

/** Receipts above this amount need a revenue stamp (Indian Stamp Act, Schedule I, article 53). */
const STAMP_LIMIT = 5_000;

/** Income-tax law bars taking this much or more in cash from one person in a day. */
const CASH_LIMIT = 200_000;

const BLANK: ReceiptDraft = {
  kind: "plain",
  seller: EMPTY_PARTY,
  logo: "",
  signature: "",
  signatory: "",
  accent: BLANK_DRAFT.accent,
  date: "",
  buyer: EMPTY_PARTY,
  number: "",
  amount: "",
  method: METHODS[0],
  transaction: "",
  purpose: "",
  invoice: "",
  invoiceDate: "",
  owed: "",
  gstRate: "18",
  placeOfSupply: "",
  reverseCharge: false,
  stamp: false,
  notes: "",
};

const EXAMPLE: ReceiptDraft = {
  ...BLANK,
  seller: invoice.example.seller,
  buyer: invoice.example.buyer,
  number: "RC/26-27/001",
  date: "2026-12-17",
  amount: "10000",
  method: "Bank transfer",
  transaction: "UTR 000000000000",
  purpose: "Part payment for cartons and label design",
  invoice: "INV/26-27/001",
  invoiceDate: "2026-12-17",
  owed: "14492",
  stamp: true,
};

/** Dates and numbers a receipt that has none. */
const stamped = (draft: ReceiptDraft, today: string): ReceiptDraft => ({
  ...draft,
  date: draft.date || today,
  number: draft.number || firstNumber(PREFIX, today),
});

/** Rebuilds a receipt from saved data, dropping anything damaged. */
export const parseReceipt = (saved: unknown): ReceiptDraft | undefined => {
  if (typeof saved !== "object" || saved === null) return undefined;
  const draft = cleanBase(mergeShape(BLANK, saved));
  return {
    ...draft,
    kind: oneOf(draft.kind, ["plain", "voucher"], "plain"),
    method: oneOf<string>(draft.method, METHODS, METHODS[0]),
  };
};

/** Lists the totals of a receipt: the tax inside an advance, or what is still owed. */
const totalsOf = (
  draft: ReceiptDraft,
  { amount, balance, supply, place, tax }: ReceiptFigures,
): ViewTotal[] => {
  /** Formats rupees with paise. */
  const money = (value: number): string =>
    formatMoney(value, "INR", { fixed: true });
  const received = {
    label: "Amount received",
    value: money(amount),
    strong: true,
  };
  if (draft.kind === "plain") {
    return balance === undefined
      ? [received]
      : [
          { label: "Amount due", value: money(roundTo(balance + amount)) },
          received,
          { label: "Balance due", value: money(balance), strong: true },
        ];
  }
  const note = draft.reverseCharge ? " (paid by customer)" : "";
  return [
    { label: "Advance before tax", value: money(tax.taxable) },
    ...(supply === "inter"
      ? [{ label: `IGST${note}`, value: money(tax.igst) }]
      : [
          { label: `CGST${note}`, value: money(tax.cgst) },
          { label: `${stateTaxName(place)}${note}`, value: money(tax.sgst) },
        ]),
    received,
  ];
};

/** Lists what is missing or wrong, following rule 50 of the CGST Rules for receipt vouchers. */
const findReceiptProblems = (draft: ReceiptDraft): string[] => {
  const problems: string[] = [];
  const { seller, buyer } = draft;
  const voucher = draft.kind === "voucher";
  const { amount, balance } = readReceipt(draft);

  if (!seller.name.trim()) problems.push("Add your business name.");
  if (!seller.address.trim()) problems.push("Add your address.");
  for (const [whose, party] of [
    ["your", seller],
    ["the customer's", buyer],
  ] as const) {
    const gstin = checkGstin(party.gstin);
    if (party.gstin.trim() && !gstin.valid)
      problems.push(`Check ${whose} GSTIN. ${gstin.problem}.`);
  }
  if (!draft.number.trim()) problems.push("Add the receipt number.");
  if (!draft.date) problems.push("Add the date.");
  if (!buyer.name.trim()) problems.push("Add who paid you.");
  if (amount <= 0) problems.push("Add the amount you received.");
  if (!voucher && balance !== undefined && balance < 0)
    problems.push("The amount received is more than the amount due.");
  if (draft.method === "Cash" && amount >= CASH_LIMIT) {
    problems.push(
      "Income-tax law doesn't allow ₹2 lakh or more in cash from one person in a day.",
    );
  }
  if (amount > STAMP_LIMIT && !draft.stamp) {
    problems.push(
      "Receipts for more than ₹5,000 need a ₹1 revenue stamp. Tick the box to leave space for it.",
    );
  }
  if (!voucher) return problems;
  if (!seller.gstin.trim())
    problems.push("Add your GSTIN. A receipt voucher needs one.");
  if (draft.number.trim() && !/^[A-Za-z0-9/-]{1,16}$/.test(draft.number.trim()))
    problems.push(
      "GST allows up to 16 characters in the voucher number: letters, digits, hyphens and slashes.",
    );
  if (!buyer.address.trim()) problems.push("Add the customer's address.");
  if (!draft.purpose.trim())
    problems.push("Describe the goods or service the advance is for.");
  return problems;
};

/** Turns an invoice into a receipt for what was still to be paid on it. */
export const invoiceToReceipt: Conversion<DocumentDraft> = {
  slug: SLUG,
  label: "Make a payment receipt",
  convert: (draft, today) => {
    const last = parseReceipt(loadSaved(SLUG))?.number;
    const { balance } = computeTotals(draft);
    // Receipts are in rupees, so a foreign total is left for the visitor to fill in.
    const due = draft.currency === "INR" && balance > 0 ? String(balance) : "";
    return stamped(
      {
        ...BLANK,
        seller: draft.seller,
        logo: draft.logo,
        signature: draft.signature,
        signatory: draft.signatory,
        accent: draft.accent,
        buyer: draft.buyer,
        number: last ? nextNumber(last) : "",
        amount: due,
        owed: due,
        invoice: draft.number,
        invoiceDate: draft.date,
      },
      today,
    );
  },
};

/** Payment receipts and GST receipt vouchers. */
export const kind: DocumentKind<ReceiptDraft> = {
  slug: SLUG,
  noun: "receipt",
  example: EXAMPLE,
  dateExample: (today) => ({
    ...EXAMPLE,
    date: today,
    invoiceDate: today,
    invoice: firstNumber(invoice.prefix, today),
    number: firstNumber(PREFIX, today),
  }),
  start: (draft, today) => stamped({ ...BLANK, kind: draft.kind }, today),
  next: [
    {
      label: "Next receipt",
      build: (draft, today) => ({
        ...BLANK,
        kind: draft.kind,
        seller: draft.seller,
        logo: draft.logo,
        signature: draft.signature,
        signatory: draft.signatory,
        accent: draft.accent,
        method: draft.method,
        gstRate: draft.gstRate,
        number: nextNumber(draft.number),
        date: today,
      }),
    },
  ],
  restore: (saved, today) => {
    const draft = parseReceipt(saved);
    return draft && stamped(draft, today);
  },
  view: (draft) => {
    const voucher = draft.kind === "voucher";
    const figures = readReceipt(draft);
    const title = voucher ? "Receipt Voucher" : "Payment Receipt";
    const seller = partyView("From", draft.seller, { showGst: true });
    // An advance comes before any invoice, so a voucher has none to point at.
    const against = voucher
      ? ""
      : [
          draft.invoice.trim() && `Against invoice ${draft.invoice.trim()}`,
          draft.invoiceDate && `dated ${dateText(draft.invoiceDate)}`,
        ]
          .filter(Boolean)
          .join(" ");
    return {
      title,
      accent: draft.accent,
      logo: draft.logo,
      seller,
      facts: filled([
        { label: "Number", value: draft.number },
        { label: "Date", value: dateText(draft.date) },
        { label: "Paid by", value: draft.method },
        {
          label: draft.method === "Cheque" ? "Cheque no." : "Payment ref.",
          value: draft.transaction,
        },
        {
          label: "Place of supply",
          value: !voucher
            ? ""
            : draft.placeOfSupply === PLACE_UNKNOWN
              ? "Not yet known"
              : figures.place && stateText(figures.place),
        },
        {
          label: "Reverse charge",
          value: voucher ? (draft.reverseCharge ? "Yes" : "No") : "",
        },
      ]),
      parties: [partyView("Received from", draft.buyer, { showGst: true })],
      banner: "",
      items: {
        label: "Payment",
        columns: withShares([
          {
            key: "item",
            label: voucher ? "Advance for" : "Payment for",
            align: "left",
            width: 60,
          },
          ...(voucher
            ? ([
                { key: "rate", label: "GST", align: "right", width: 15 },
              ] as const)
            : []),
          { key: "amount", label: "Amount (₹)", align: "right", width: 25 },
        ]),
        rows: [
          {
            item: draft.purpose.trim() || against || "Payment received",
            details: draft.purpose.trim() ? against : "",
            rate: `${formatNumber(figures.rate, 2)}%`,
            amount: formatAmount(figures.amount),
          },
        ],
      },
      totals: totalsOf(draft, figures),
      words: figures.amount > 0 ? (amountInWords(figures.amount) ?? "") : "",
      payment: [],
      notes: draft.notes.trim()
        ? [{ heading: "Notes", text: draft.notes.trim() }]
        : [],
      disclaimer:
        draft.method === "Cheque"
          ? "This receipt is valid once the cheque clears."
          : "",
      signature: {
        above: seller.name && `For ${seller.name}`,
        image: draft.signature,
        below: draft.signatory.trim() || "Authorised signatory",
        stamp: draft.stamp,
      },
      counterSign: "",
      footer: [title, draft.number.trim()].filter(Boolean).join(" "),
    };
  },
  copies: () => [""],
  problems: findReceiptProblems,
  Editor: ReceiptEditor,
};
