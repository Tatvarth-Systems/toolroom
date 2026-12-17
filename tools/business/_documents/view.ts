import { amountInWords } from "@/lib/amount-in-words";
import { formatDay, parseDay } from "@/lib/dates";
import { checkGstin, GST_STATES, normaliseGstin } from "@/lib/gstin";
import {
  formatAmount,
  formatMoney,
  formatNumber,
  readNumber,
  roundTo,
} from "@/lib/money";
import { buildUpiLink, isUpiId } from "@/lib/upi";

import { partyState } from "./draft";
import { computeTotals, stateTaxName, type DocumentTotals } from "./totals";
import type {
  CopyChoice,
  DocumentConfig,
  DocumentDraft,
  DocumentView,
  Party,
  ViewColumn,
  ViewFact,
  ViewParty,
  ViewTable,
  ViewTotal,
} from "./types";

/** Labels for each set of copies, worded as in rule 48 of the CGST Rules. */
const COPY_LABELS: Readonly<Record<CopyChoice, readonly string[]>> = {
  single: [""],
  original: ["Original for recipient"],
  services: ["Original for recipient", "Duplicate for supplier"],
  goods: [
    "Original for recipient",
    "Duplicate for transporter",
    "Triplicate for supplier",
  ],
};

/** Lists the labels to print on each copy; a blank label means one plain copy. */
export const copyLabels = (draft: DocumentDraft): readonly string[] =>
  COPY_LABELS[draft.copies];

/** Splits typed text into lines, dropping blank ones. */
const textLines = (text: string): string[] =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

/** Writes a state as it appears on GST documents, e.g. "Maharashtra (27)". */
const stateText = (code: string): string => `${GST_STATES[code]} (${code})`;

/** Writes a typed date for reading, or nothing when it is blank. */
const dateText = (iso: string): string => {
  const day = parseDay(iso);
  return day === undefined ? "" : formatDay(day);
};

/** Keeps only facts that have a value. */
const filled = (facts: readonly ViewFact[]): ViewFact[] =>
  facts.filter((fact) => fact.value.trim() !== "");

/** Lays out a party's address block; the PAN is read from the GSTIN. */
const partyView = (
  heading: string,
  party: Party,
  { showGst, country = "" }: { showGst: boolean; country?: string },
): ViewParty => {
  const state = partyState(party);
  const gstin = checkGstin(party.gstin);
  return {
    heading,
    name: party.name.trim(),
    lines: [
      ...textLines(party.address),
      country.trim(),
      !country.trim() && state && `State: ${stateText(state)}`,
      showGst && party.gstin.trim() && `GSTIN: ${normaliseGstin(party.gstin)}`,
      showGst && gstin.parts?.holder && `PAN: ${gstin.parts.pan}`,
      party.phone.trim() && `Phone: ${party.phone.trim()}`,
      party.email.trim(),
    ].filter((line): line is string => Boolean(line)),
  };
};

/** Scales column shares so they add up to 100 whatever columns are shown. */
const withShares = (columns: readonly ViewColumn[]): ViewColumn[] => {
  const sum = columns.reduce((total, column) => total + column.width, 0);
  return columns.map((column) => ({
    ...column,
    width: (column.width / sum) * 100,
  }));
};

/** Builds the table of items, leaving out columns nobody filled in. */
const itemsTable = (
  draft: DocumentDraft,
  totals: DocumentTotals,
): ViewTable => {
  const { currency } = draft;
  const hasCode =
    draft.mode !== "none" || draft.lines.some((line) => line.code);
  const hasDiscount = totals.lines.some((line) => line.discount > 0);
  const columns: (ViewColumn | false)[] = [
    { key: "index", label: "#", align: "left", width: 4 },
    { key: "item", label: "Description", align: "left", width: 34 },
    hasCode && { key: "code", label: "HSN/SAC", align: "left", width: 10 },
    { key: "quantity", label: "Qty", align: "right", width: 10 },
    { key: "rate", label: "Rate", align: "right", width: 13 },
    hasDiscount && {
      key: "discount",
      label: "Disc.",
      align: "right",
      width: 7,
    },
    totals.hasGst && { key: "gst", label: "GST", align: "right", width: 7 },
    {
      key: "amount",
      label: totals.hasGst ? "Taxable value" : "Amount",
      align: "right",
      width: 15,
    },
  ];
  return {
    columns: withShares(
      columns.filter((column): column is ViewColumn => Boolean(column)),
    ),
    rows: draft.lines.map((line, index) => {
      const computed = totals.lines[index];
      return {
        index: String(index + 1),
        item: line.description.trim(),
        details: line.details.trim(),
        code: line.code.trim(),
        quantity:
          `${formatNumber(computed.quantity, 3)} ${line.unit.trim()}`.trim(),
        rate: formatAmount(roundTo(computed.unitRate), currency),
        discount:
          computed.discount > 0
            ? `${formatNumber(computed.discount, 2)}%`
            : "–",
        gst: `${formatNumber(computed.gstRate, 2)}%`,
        amount: formatAmount(computed.taxable, currency),
      };
    }),
  };
};

/** Builds the tax table by HSN and rate, with the rate and amount of each tax as rule 46 asks. */
const taxTable = (draft: DocumentDraft, totals: DocumentTotals): ViewTable => {
  const { currency } = draft;
  const stateTax = stateTaxName(totals.place);
  const intra = totals.supply === "intra";
  const columns: ViewColumn[] = [
    { key: "code", label: "HSN/SAC", align: "left", width: 18 },
    { key: "taxable", label: "Taxable value", align: "right", width: 20 },
    ...(intra
      ? ([
          { key: "cgst", label: "CGST", align: "right", width: 21 },
          { key: "sgst", label: stateTax, align: "right", width: 21 },
        ] as const)
      : ([{ key: "igst", label: "IGST", align: "right", width: 42 }] as const)),
    { key: "tax", label: "Total tax", align: "right", width: 20 },
  ];
  /** Writes a tax amount with its rate in front, e.g. "9%  900.00". */
  const withRate = (rate: number, amount: number): string =>
    `${formatNumber(rate, 3)}%  ${formatAmount(amount, currency)}`;
  return {
    columns: withShares(columns),
    rows: totals.groups.map((group) => ({
      code: group.code || "–",
      taxable: formatAmount(group.taxable, currency),
      cgst: withRate(group.rate / 2, group.cgst),
      sgst: withRate(group.rate / 2, group.sgst),
      igst: withRate(group.rate, group.igst),
      tax: formatAmount(group.tax, currency),
    })),
  };
};

/** Lists the totals from the value before tax down to what is still to be paid. */
const totalsList = (
  draft: DocumentDraft,
  totals: DocumentTotals,
): ViewTotal[] => {
  /** Formats money in the document's currency. */
  const money = (value: number): string =>
    formatMoney(value, draft.currency, { fixed: true });
  const taxes: ViewTotal[] = !totals.hasGst
    ? []
    : totals.supply === "intra"
      ? [
          { label: "CGST", value: money(totals.cgst) },
          { label: stateTaxName(totals.place), value: money(totals.sgst) },
        ]
      : [{ label: "IGST", value: money(totals.igst) }];
  const reverse = draft.mode === "gst" && draft.reverseCharge;
  return [
    {
      label: totals.hasGst ? "Taxable value" : "Subtotal",
      value: money(totals.taxable),
    },
    ...taxes.map((tax) =>
      reverse ? { ...tax, label: `${tax.label} (paid by buyer)` } : tax,
    ),
    ...(totals.roundOff !== 0
      ? [{ label: "Round off", value: money(totals.roundOff) }]
      : []),
    { label: "Total", value: money(totals.total), strong: true },
    ...(totals.received > 0
      ? [
          { label: "Received", value: money(totals.received) },
          { label: "Balance due", value: money(totals.balance), strong: true },
        ]
      : []),
  ];
};

/** Returns the wording GST rules want on the face of the document, or nothing. */
const bannerText = (draft: DocumentDraft): string => {
  if (draft.mode === "supply" && draft.composition) {
    return "Composition taxable person, not eligible to collect tax on supplies";
  }
  if (draft.mode !== "export") return "";
  return draft.exportWithTax
    ? "SUPPLY MEANT FOR EXPORT/SUPPLY TO SEZ UNIT OR SEZ DEVELOPER FOR AUTHORISED OPERATIONS ON PAYMENT OF INTEGRATED TAX"
    : "SUPPLY MEANT FOR EXPORT/SUPPLY TO SEZ UNIT OR SEZ DEVELOPER FOR AUTHORISED OPERATIONS UNDER BOND OR LETTER OF UNDERTAKING WITHOUT PAYMENT OF INTEGRATED TAX";
};

/** Turns a draft into a finished document, ready to preview, print or save as a PDF. */
export const buildView = (
  config: DocumentConfig,
  draft: DocumentDraft,
): DocumentView => {
  const totals = computeTotals(draft);
  const mode =
    config.modes.find((option) => option.value === draft.mode) ??
    config.modes[0];
  const showGst = draft.mode !== "none";
  const isExport = draft.mode === "export";
  const seller = partyView("From", draft.seller, { showGst });
  const exchangeRate = readNumber(draft.exchangeRate).value;
  const foreign = draft.currency !== "INR";
  const due = totals.balance;
  const canPayByUpi = !foreign && isUpiId(draft.upiId) && due > 0;

  return {
    title: mode.title,
    accent: draft.accent,
    logo: draft.logo,
    seller,
    facts: filled([
      { label: "Number", value: draft.number },
      { label: "Date", value: dateText(draft.date) },
      { label: "Due date", value: dateText(draft.dueDate) },
      { label: "PO or reference", value: draft.reference },
      {
        label: "Place of supply",
        value:
          draft.mode === "gst" || draft.mode === "supply"
            ? totals.place && stateText(totals.place)
            : "",
      },
      // "$" alone could be any of four currencies.
      { label: "Currency", value: foreign ? draft.currency : "" },
      {
        label: "LUT or bond no.",
        value: isExport && !draft.exportWithTax ? draft.lut : "",
      },
      {
        label: "Reverse charge",
        value: draft.mode === "gst" ? (draft.reverseCharge ? "Yes" : "No") : "",
      },
    ]),
    parties: [
      partyView("Bill to", draft.buyer, {
        showGst,
        country: isExport ? draft.country : "",
      }),
      ...(draft.shipTo.trim()
        ? [{ heading: "Deliver to", name: "", lines: textLines(draft.shipTo) }]
        : []),
    ],
    banner: bannerText(draft),
    items: itemsTable(draft, totals),
    totals: [
      ...totalsList(draft, totals),
      ...(foreign && exchangeRate
        ? [
            {
              label: `In rupees at ${formatNumber(exchangeRate, 4)}`,
              value: formatMoney(roundTo(totals.total * exchangeRate), "INR", {
                fixed: true,
              }),
            },
          ]
        : []),
    ],
    words: amountInWords(totals.total, draft.currency) ?? "",
    taxTable:
      totals.hasGst && totals.tax > 0 ? taxTable(draft, totals) : undefined,
    payment: filled([
      { label: "Account name", value: draft.bank.accountName },
      { label: "Account no.", value: draft.bank.accountNumber },
      { label: "IFSC", value: draft.bank.ifsc.toUpperCase() },
      { label: "SWIFT", value: foreign ? draft.bank.swift : "" },
      { label: "Bank", value: draft.bank.bankName },
      { label: "UPI", value: foreign ? "" : draft.upiId },
    ]),
    upi: canPayByUpi
      ? {
          link: buildUpiLink({
            id: draft.upiId,
            name: seller.name || "Payment",
            amount: due,
            note: draft.number,
          }),
          caption: `Scan to pay ${formatMoney(due)}`,
        }
      : undefined,
    notes: [
      { heading: "Notes", text: draft.notes.trim() },
      { heading: "Terms", text: draft.terms.trim() },
    ].filter((note) => note.text),
    signature: {
      above: seller.name && `For ${seller.name}`,
      image: draft.signature,
      below: draft.signatory.trim() || "Authorised signatory",
    },
    footer: [mode.title, draft.number.trim()].filter(Boolean).join(" "),
  };
};
