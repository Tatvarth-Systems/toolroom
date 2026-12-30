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

import { unitPrice } from "../_billing/totals";
import { partyState } from "./draft";
import { readPacking } from "./packing";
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

/** Labels for each set of copies, worded as in rules 48 (invoices) and 55 (challans) of the CGST Rules. */
const COPY_LABELS = {
  invoice: {
    original: ["Original for recipient"],
    services: ["Original for recipient", "Duplicate for supplier"],
    goods: [
      "Original for recipient",
      "Duplicate for transporter",
      "Triplicate for supplier",
    ],
  },
  challan: {
    original: ["Original for consignee"],
    services: ["Original for consignee", "Duplicate for consigner"],
    goods: [
      "Original for consignee",
      "Duplicate for transporter",
      "Triplicate for consigner",
    ],
  },
} as const satisfies Record<
  string,
  Record<Exclude<CopyChoice, "single">, readonly string[]>
>;

/** Lists the labels to print on each copy; a blank label means one plain copy. */
export const copyLabels = (
  config: DocumentConfig,
  draft: DocumentDraft,
): readonly string[] =>
  config.copySet && draft.copies !== "single"
    ? COPY_LABELS[config.copySet][draft.copies]
    : [""];

/** Says whether a document shows no prices: a packing slip never does, and some others may go out without. */
export const hidesPrices = (
  config: DocumentConfig,
  draft: DocumentDraft,
): boolean =>
  Boolean(config.packing) ||
  (Boolean(config.optionalPrices) &&
    draft.lines.every((line) => line.rate.trim() === ""));

/** Finds the chosen mode, or the first one when a saved draft names a mode this document doesn't have. */
export const modeOf = (config: DocumentConfig, draft: DocumentDraft) =>
  config.modes.find((option) => option.value === draft.mode) ?? config.modes[0];

/** Finds the chosen variant, or the first; undefined when the document has none. */
export const variantOf = (config: DocumentConfig, draft: DocumentDraft) =>
  config.variants?.find((option) => option.value === draft.variant) ??
  config.variants?.[0];

/** Lists the reasons to choose from, which can depend on the variant. */
export const reasonsOf = (config: DocumentConfig, draft: DocumentDraft) =>
  variantOf(config, draft)?.reasons ?? config.reasons;

/** Splits typed text into lines, dropping blank ones. */
export const textLines = (text: string): string[] =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

/** Writes a state as it appears on GST documents, e.g. "Maharashtra (27)". */
export const stateText = (code: string): string =>
  `${GST_STATES[code]} (${code})`;

/** Writes a typed date for reading, or nothing when it is blank. */
export const dateText = (iso: string): string => {
  const day = parseDay(iso);
  return day === undefined ? "" : formatDay(day);
};

/** Keeps only facts that have a value. */
export const filled = (facts: readonly ViewFact[]): ViewFact[] =>
  facts.filter((fact) => fact.value.trim() !== "");

/** Lays out a party's address block; the PAN is read from the GSTIN. */
export const partyView = (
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
export const withShares = (columns: readonly ViewColumn[]): ViewColumn[] => {
  const sum = columns.reduce((total, column) => total + column.width, 0);
  return columns.map((column) => ({
    ...column,
    width: (column.width / sum) * 100,
  }));
};

/** Writes a typed weight with its unit, or nothing when there is none. */
const weightText = (text: string): string => {
  const { value } = readNumber(text);
  return value ? `${formatNumber(value, 3)} kg` : "";
};

/** Adds up a packing slip: boxes, quantity when every line has the same unit, and weights. */
const packingTotals = (draft: DocumentDraft): ViewTotal[] => {
  const packed = readPacking(draft);
  return filled([
    {
      label: "Total quantity",
      value:
        packed.quantity === undefined
          ? ""
          : `${formatNumber(packed.quantity, 3)} ${draft.lines[0].unit.trim()}`.trim(),
    },
    { label: "Net weight", value: weightText(String(packed.netWeight)) },
    { label: "Gross weight", value: weightText(draft.grossWeight) },
    {
      label: "Boxes",
      value: packed.boxes > 0 ? formatNumber(packed.boxes) : "",
    },
  ]).map((total) => ({ ...total, strong: total.label === "Boxes" }));
};

/** Builds the table of items, leaving out columns nobody filled in. */
const itemsTable = (
  config: DocumentConfig,
  draft: DocumentDraft,
  totals: DocumentTotals,
  prices: boolean,
): ViewTable => {
  const { currency } = draft;
  const hasCode =
    draft.mode !== "none" || draft.lines.some((line) => line.code);
  const hasBox = config.packing && draft.lines.some((line) => line.box?.trim());
  const hasWeight =
    config.packing && draft.lines.some((line) => line.weight?.trim());
  const hasDiscount = totals.lines.some((line) => line.discount > 0);
  const columns: (ViewColumn | false | undefined)[] = [
    { key: "index", label: "#", align: "left", width: 4 },
    hasBox && { key: "box", label: "Box", align: "left", width: 8 },
    { key: "item", label: "Description", align: "left", width: 34 },
    hasCode && { key: "code", label: "HSN/SAC", align: "left", width: 10 },
    { key: "quantity", label: "Qty", align: "right", width: 10 },
    hasWeight && {
      key: "weight",
      label: "Net weight",
      align: "right",
      width: 12,
    },
    prices && { key: "rate", label: "Rate", align: "right", width: 13 },
    prices &&
      hasDiscount && {
        key: "discount",
        label: "Disc.",
        align: "right",
        width: 7,
      },
    prices &&
      totals.hasGst && { key: "gst", label: "GST", align: "right", width: 7 },
    prices && {
      key: "amount",
      label: totals.hasGst ? "Taxable value" : "Amount",
      align: "right",
      width: 15,
    },
  ];
  return {
    label: "Items",
    columns: withShares(
      columns.filter((column): column is ViewColumn => Boolean(column)),
    ),
    rows: draft.lines.map((line, index) => {
      const computed = totals.lines[index];
      return {
        index: String(index + 1),
        box: line.box?.trim() || "–",
        weight: weightText(line.weight ?? "") || "–",
        item: line.description.trim(),
        details: line.details.trim(),
        code: line.code.trim(),
        quantity:
          `${formatNumber(computed.quantity, 3)} ${line.unit.trim()}`.trim(),
        rate: unitPrice(computed.unitRate, currency),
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
    label: "Tax summary",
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
  config: DocumentConfig,
  draft: DocumentDraft,
  totals: DocumentTotals,
  advance: number,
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
  const received = config.payment ? totals.received : 0;
  return [
    // Without tax or rounding the subtotal would only repeat the total.
    ...(totals.hasGst || totals.roundOff !== 0
      ? [
          {
            label: totals.hasGst ? "Taxable value" : "Subtotal",
            value: money(totals.taxable),
          },
        ]
      : []),
    ...taxes.map((tax) =>
      reverse ? { ...tax, label: `${tax.label} (paid by buyer)` } : tax,
    ),
    ...(totals.roundOff !== 0
      ? [{ label: "Round off", value: money(totals.roundOff) }]
      : []),
    {
      label:
        variantOf(config, draft)?.totalLabel ?? config.totalLabel ?? "Total",
      value: money(totals.total),
      strong: true,
    },
    ...(advance > 0
      ? [
          {
            label: `Advance due (${formatNumber((advance / totals.total) * 100, 2)}%)`,
            value: money(advance),
            strong: true,
          },
        ]
      : []),
    ...(received > 0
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

/** Works out how much to ask for up front, or 0 when no valid percentage is given. */
const advanceAmount = (
  config: DocumentConfig,
  draft: DocumentDraft,
  total: number,
): number => {
  const percent = readNumber(draft.advance, { max: 100 }).value ?? 0;
  if (!config.advance || percent === 0) return 0;
  const advance = (total * percent) / 100;
  return draft.currency === "INR" ? Math.round(advance) : roundTo(advance);
};

/** Turns a draft into a finished document, ready to preview, print or save as a PDF. */
export const buildView = (
  config: DocumentConfig,
  draft: DocumentDraft,
): DocumentView => {
  const totals = computeTotals(draft, config);
  const mode = modeOf(config, draft);
  const title = variantOf(config, draft)?.title ?? mode.title;
  const showGst = draft.mode !== "none" || Boolean(mode.optionalGstin);
  const isExport = draft.mode === "export";
  const prices = !hidesPrices(config, draft);
  const seller = partyView("From", draft.seller, { showGst });
  const exchangeRate = readNumber(draft.exchangeRate).value;
  const foreign = draft.currency !== "INR";
  const advance = advanceAmount(config, draft, totals.total);
  const due = advance || totals.balance;
  const payable =
    prices && (config.payment === "advance" ? advance > 0 : config.payment);

  return {
    title,
    accent: draft.accent,
    logo: draft.logo,
    seller,
    facts: filled([
      { label: "Number", value: draft.number },
      { label: "Date", value: dateText(draft.date) },
      {
        label: config.due?.paper ?? "",
        value: config.due ? dateText(draft.dueDate) : "",
      },
      { label: config.reference.paper, value: draft.reference },
      {
        label: config.reference.date?.paper ?? "",
        value: config.reference.date ? dateText(draft.referenceDate) : "",
      },
      { label: "Reason", value: reasonsOf(config, draft) ? draft.reason : "" },
      {
        label: "Place of supply",
        value:
          draft.mode === "gst" || draft.mode === "supply"
            ? totals.place && stateText(totals.place)
            : "",
      },
      // "$" alone could be any of four currencies.
      { label: "Currency", value: foreign && prices ? draft.currency : "" },
      {
        label: "LUT or bond no.",
        value:
          config.invoice && isExport && !draft.exportWithTax ? draft.lut : "",
      },
      {
        label: "Reverse charge",
        value:
          config.invoice && draft.mode === "gst"
            ? draft.reverseCharge
              ? "Yes"
              : "No"
            : "",
      },
      ...(config.transport
        ? [
            { label: "Transporter", value: draft.transporter },
            { label: "Vehicle no.", value: draft.vehicle.toUpperCase() },
            { label: "E-way bill no.", value: draft.ewayBill },
          ]
        : []),
    ]),
    parties: [
      partyView(config.party.heading, draft.buyer, {
        showGst,
        country: isExport ? draft.country : "",
      }),
      ...(draft.shipTo.trim()
        ? [{ heading: "Deliver to", name: "", lines: textLines(draft.shipTo) }]
        : []),
    ],
    banner: config.invoice ? bannerText(draft) : "",
    items: itemsTable(config, draft, totals, prices),
    totals: prices
      ? [
          ...totalsList(config, draft, totals, advance),
          ...(foreign && exchangeRate
            ? [
                {
                  label: `In rupees at ${formatNumber(exchangeRate, 4)}`,
                  value: formatMoney(
                    roundTo(totals.total * exchangeRate),
                    "INR",
                    { fixed: true },
                  ),
                },
              ]
            : []),
        ]
      : config.packing
        ? packingTotals(draft)
        : [],
    words: prices ? (amountInWords(totals.total, draft.currency) ?? "") : "",
    taxTable:
      config.statutory && totals.hasGst && totals.tax > 0
        ? taxTable(draft, totals)
        : undefined,
    payment: payable
      ? filled([
          { label: "Account name", value: draft.bank.accountName },
          { label: "Account no.", value: draft.bank.accountNumber },
          { label: "IFSC", value: draft.bank.ifsc.toUpperCase() },
          { label: "SWIFT", value: foreign ? draft.bank.swift : "" },
          { label: "Bank", value: draft.bank.bankName },
          { label: "UPI", value: foreign ? "" : draft.upiId },
        ])
      : [],
    upi:
      payable && !foreign && isUpiId(draft.upiId) && due > 0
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
    disclaimer: config.disclaimer ?? "",
    signature: {
      above: seller.name && `For ${seller.name}`,
      image: draft.signature,
      below: draft.signatory.trim() || "Authorised signatory",
    },
    counterSign: config.counterSign ?? "",
    footer: [title, draft.number.trim()].filter(Boolean).join(" "),
  };
};
