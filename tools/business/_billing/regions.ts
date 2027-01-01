import type { CurrencyCode } from "@/lib/home-currency";

import type { Paper } from "../_documents/types";
import type { BillingDraft } from "./types";

/** What an invoice usually looks like where a currency is used. */
type Region = Pick<
  BillingDraft,
  "taxMode" | "taxName" | "taxNumber" | "howToPay"
> & {
  /** Usual rate of the tax, as typed. */
  rate: string;
  /** Made-up addresses for the example. */
  seller: string;
  buyer: string;
};

/** Bank details for an example; the numbers are zeros so that nobody can pay them. */
const EXAMPLE_IBAN =
  "Bank transfer to Example Bank\nIBAN: XX00 0000 0000 0000 0000";

/**
 * Settings by currency. Standard rates checked on 29 December 2026 in the tools that use them for the
 * UK, Australia and Ontario; the others are only a starting point that the visitor can type over.
 */
const REGIONS: Readonly<Record<CurrencyCode, Region>> = {
  USD: {
    taxMode: "tax",
    taxName: "Sales tax",
    rate: "8.25",
    taxNumber: "",
    howToPay:
      "ACH transfer to Example Bank\nRouting 000000000, account 0000000000\nOr a check payable to Birchwood Print Studio",
    seller: "120 Example Street\nAustin, TX 78701\nUnited States",
    buyer: "48 Sample Avenue\nDallas, TX 75201\nUnited States",
  },
  GBP: {
    taxMode: "tax",
    taxName: "VAT",
    rate: "20",
    taxNumber: "VAT GB 000 0000 00",
    howToPay:
      "Bank transfer to Example Bank\nSort code 00-00-00, account 00000000",
    seller: "12 Example Road\nLeeds LS1 1AA\nUnited Kingdom",
    buyer: "48 Sample Street\nYork YO1 1AA\nUnited Kingdom",
  },
  EUR: {
    taxMode: "tax",
    taxName: "VAT",
    rate: "23",
    taxNumber: "VAT IE0000000A",
    howToPay: EXAMPLE_IBAN,
    seller: "12 Example Quay\nDublin 2\nIreland",
    buyer: "48 Sample Street\nCork\nIreland",
  },
  CAD: {
    taxMode: "tax",
    taxName: "HST",
    rate: "13",
    taxNumber: "GST/HST 00000 0000 RT0001",
    howToPay: "Interac e-Transfer to accounts@birchwood.example",
    seller: "120 Example Street West\nToronto, ON M5H 0A0\nCanada",
    buyer: "48 Sample Avenue\nOttawa, ON K1A 0A0\nCanada",
  },
  AUD: {
    taxMode: "tax",
    taxName: "GST",
    rate: "10",
    taxNumber: "ABN 00 000 000 000",
    howToPay: "Bank transfer\nBSB 000-000, account 000000000",
    seller: "12 Example Street\nMelbourne VIC 3000\nAustralia",
    buyer: "48 Sample Road\nGeelong VIC 3220\nAustralia",
  },
  NZD: {
    taxMode: "tax",
    taxName: "GST",
    rate: "15",
    taxNumber: "GST 000-000-000",
    howToPay: "Bank transfer to account 00-0000-0000000-00",
    seller: "12 Example Street\nAuckland 1010\nNew Zealand",
    buyer: "48 Sample Road\nHamilton 3204\nNew Zealand",
  },
  SGD: {
    taxMode: "tax",
    taxName: "GST",
    rate: "9",
    taxNumber: "GST M0-0000000-0",
    howToPay: "Bank transfer to Example Bank\nAccount 000-00000-0",
    seller: "12 Example Road\nSingapore 000000",
    buyer: "48 Sample Avenue\nSingapore 000000",
  },
  AED: {
    taxMode: "tax",
    taxName: "VAT",
    rate: "5",
    taxNumber: "TRN 000000000000000",
    howToPay: EXAMPLE_IBAN,
    seller: "Office 12, Example Tower\nDubai\nUnited Arab Emirates",
    buyer: "Office 48, Sample Building\nSharjah\nUnited Arab Emirates",
  },
  CHF: {
    taxMode: "tax",
    taxName: "VAT",
    rate: "8.1",
    taxNumber: "CHE-000.000.000 VAT",
    howToPay: EXAMPLE_IBAN,
    seller: "Beispielstrasse 12\n8001 Zürich\nSwitzerland",
    buyer: "Musterweg 48\n3011 Bern\nSwitzerland",
  },
  ZAR: {
    taxMode: "tax",
    taxName: "VAT",
    rate: "15",
    taxNumber: "VAT 0000000000",
    howToPay: "EFT to Example Bank\nBranch code 000000, account 0000000000",
    seller: "12 Example Street\nCape Town 8001\nSouth Africa",
    buyer: "48 Sample Road\nStellenbosch 7600\nSouth Africa",
  },
  INR: {
    taxMode: "none",
    taxName: "GST",
    rate: "18",
    taxNumber: "",
    howToPay: "Bank transfer to Example Bank\nAccount 0000000000",
    seller: "12 Example Road\nPune 411001\nIndia",
    buyer: "48 Sample Road\nNashik 422001\nIndia",
  },
};

/** Finds the settings for a currency; other currencies start without tax. */
export const regionOf = (currency: string): Region =>
  REGIONS[currency as CurrencyCode] ?? { ...REGIONS.INR, taxName: "VAT" };

/** Picks the paper used where a currency is: Letter in North America and A4 nearly everywhere else. */
export const paperFor = (currency: string): Paper =>
  currency === "USD" || currency === "CAD" ? "letter" : "a4";

/** Currencies to bill in: the ones the site knows first, then others by code. */
const CURRENCY_NAMES = {
  USD: "US dollar",
  EUR: "Euro",
  GBP: "British pound",
  CAD: "Canadian dollar",
  AUD: "Australian dollar",
  NZD: "New Zealand dollar",
  SGD: "Singapore dollar",
  AED: "UAE dirham",
  CHF: "Swiss franc",
  ZAR: "South African rand",
  INR: "Indian rupee",
  BRL: "Brazilian real",
  CNY: "Chinese yuan",
  CZK: "Czech koruna",
  DKK: "Danish krone",
  HKD: "Hong Kong dollar",
  HUF: "Hungarian forint",
  ILS: "Israeli new shekel",
  JPY: "Japanese yen",
  KES: "Kenyan shilling",
  KRW: "South Korean won",
  KWD: "Kuwaiti dinar",
  MXN: "Mexican peso",
  MYR: "Malaysian ringgit",
  NGN: "Nigerian naira",
  NOK: "Norwegian krone",
  PHP: "Philippine peso",
  PLN: "Polish zloty",
  QAR: "Qatari riyal",
  RON: "Romanian leu",
  SAR: "Saudi riyal",
  SEK: "Swedish krona",
  THB: "Thai baht",
  TRY: "Turkish lira",
  TWD: "New Taiwan dollar",
} as const satisfies Record<string, string>;

/** Codes of the currencies to bill in. */
export const BILLING_CURRENCIES = Object.keys(
  CURRENCY_NAMES,
) as readonly string[];

/** Currencies for a dropdown, e.g. "USD – US dollar". */
export const CURRENCY_OPTIONS = Object.entries(CURRENCY_NAMES).map(
  ([value, name]) => ({ value, label: `${value} – ${name}` }),
);

/** Says whether sellers usually head a taxed invoice "Tax invoice" where this currency is used. */
export const saysTaxInvoice = (currency: string): boolean =>
  ["AUD", "SGD", "AED", "ZAR"].includes(currency);
