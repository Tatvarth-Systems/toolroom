import { parseDay, toIsoDate } from "@/lib/dates";

import {
  BLANK_DRAFT,
  cleanBase,
  EMPTY_PARTY,
  mergeShape,
  nextNumber,
  oneOf,
  parseRows,
} from "../_documents/draft";
import { BILLING_CURRENCIES, paperFor, regionOf } from "./regions";
import type { BillingConfig, BillingDraft, BillingLine } from "./types";

/** An item with nothing filled in, at a tax rate. */
const emptyLine = (tax = "", tax2 = ""): BillingLine => ({
  id: "1",
  description: "",
  details: "",
  quantity: "1",
  unit: "",
  rate: "",
  tax,
  tax2,
});

/** Makes an empty line with an id no other line has, keeping the last line's tax rates as a head start. */
export const newBillingLine = (lines: readonly BillingLine[]): BillingLine => ({
  ...emptyLine(lines.at(-1)?.tax, lines.at(-1)?.tax2),
  id: String(Math.max(0, ...lines.map((line) => Number(line.id) || 0)) + 1),
});

/** An empty document set up for the place where a currency is used. */
export const blankFor = (currency: string): BillingDraft => {
  const region = regionOf(currency);
  return {
    seller: EMPTY_PARTY,
    logo: "",
    signature: "",
    signatory: "",
    accent: BLANK_DRAFT.accent,
    date: "",
    paper: paperFor(currency),
    title: "",
    currency,
    taxNumber: "",
    buyer: EMPTY_PARTY,
    buyerTaxNumber: "",
    shipTo: "",
    number: "",
    dueDate: "",
    supplyDate: "",
    reference: "",
    taxMode: region.taxMode,
    taxName: region.taxName,
    taxName2: "",
    pricesIncludeTax: false,
    lines: [emptyLine(region.rate)],
    discount: "",
    discountKind: "percent",
    paid: "",
    deposit: "",
    howToPay: "",
    notes: "",
    terms: "",
  };
};

/** Moves a date by a number of days, or returns nothing for a date that can't be read. */
export const shiftDays = (iso: string, by: number): string => {
  const day = parseDay(iso);
  return day === undefined ? "" : toIsoDate(day + by);
};

/** Gives a new document its number and dates. */
export const stampBilling = (
  config: BillingConfig,
  draft: BillingDraft,
  today: string,
): BillingDraft => ({
  ...draft,
  number: draft.number || `${config.prefix}-001`,
  date: today,
  dueDate: shiftDays(today, config.due.days),
});

/** The example as it would look where a currency is used. */
export const exampleFor = (
  config: BillingConfig,
  currency: string,
  today: string,
): BillingDraft => {
  const region = regionOf(currency);
  return stampBilling(
    config,
    {
      ...blankFor(currency),
      ...config.example,
      lines: config.example.lines.map((line) => ({
        ...line,
        tax: region.rate,
      })),
      seller: {
        ...EMPTY_PARTY,
        name: "Birchwood Print Studio",
        address: region.seller,
        email: "accounts@birchwood.example",
      },
      buyer: {
        ...EMPTY_PARTY,
        name: "Harbour Lane Coffee",
        address: region.buyer,
      },
      taxNumber: region.taxNumber,
      howToPay: region.howToPay,
      accent: "#0f766e",
      number: `${config.prefix}-014`,
    },
    today,
  );
};

/** Starts the next document: keeps the business, currency, tax and terms, and clears the rest. */
export const nextBilling = (
  config: BillingConfig,
  draft: BillingDraft,
  today: string,
): BillingDraft =>
  stampBilling(
    config,
    {
      ...draft,
      buyer: EMPTY_PARTY,
      buyerTaxNumber: "",
      shipTo: "",
      supplyDate: "",
      reference: "",
      lines: [{ ...newBillingLine(draft.lines), id: "1" }],
      discount: "",
      paid: "",
      notes: "",
      number: nextNumber(draft.number),
    },
    today,
  );

/** Rebuilds a draft from saved data, dropping anything unknown or damaged; undefined when there is nothing to use. */
export const parseBilling = (
  saved: unknown,
  home: string,
): BillingDraft | undefined => {
  if (typeof saved !== "object" || saved === null) return undefined;
  const source = saved as Partial<Record<keyof BillingDraft, unknown>>;
  const currency =
    BILLING_CURRENCIES.find((code) => code === source.currency) ?? home;
  const blank = blankFor(currency);
  const draft = cleanBase(mergeShape(blank, saved));
  const lines = parseRows(emptyLine(), source.lines);
  return {
    ...draft,
    currency,
    paper: oneOf(draft.paper, ["a4", "letter"], blank.paper),
    taxMode: oneOf(draft.taxMode, ["none", "tax", "reverse"], blank.taxMode),
    discountKind: oneOf(draft.discountKind, ["percent", "amount"], "percent"),
    lines: lines.length > 0 ? lines : blank.lines,
  };
};
