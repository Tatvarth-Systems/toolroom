/** A seller, buyer or other party as an e-invoice names it. */
export type EParty = {
  /** Number one side gave the other, such as a customer number. */
  id: string;
  name: string;
  /** Name the business trades under, when it differs. */
  tradeName: string;
  street: string;
  /** Further address lines. */
  extra: string;
  zip: string;
  city: string;
  region: string;
  country: string;
  vatId: string;
  /** National tax number, such as the German Steuernummer. */
  taxNumber: string;
  /** Number in a company register. */
  legalId: string;
  /** Address for electronic delivery with its scheme, such as EM for email. */
  endpoint: string;
  endpointScheme: string;
  contact: string;
  phone: string;
  email: string;
};

/** Where goods were delivered. */
export type EAddress = Pick<
  EParty,
  "name" | "street" | "extra" | "zip" | "city" | "country"
>;

/** A discount or an extra charge on a line or on the whole invoice. */
export type EAdjustment = {
  charge: boolean;
  amount: number;
  percent?: number;
  reason: string;
  category: string;
  rate?: number;
};

export type ELine = {
  id: string;
  name: string;
  description: string;
  note: string;
  quantity?: number;
  /** Unit code of UN/ECE Recommendation 20, such as HUR for hours. */
  unit: string;
  price?: number;
  /** Number of units the price is for; 1 when left out. */
  priceBase?: number;
  net?: number;
  category: string;
  rate?: number;
  from: string;
  to: string;
  adjustments: readonly EAdjustment[];
};

export type ETax = {
  category: string;
  rate?: number;
  base?: number;
  amount?: number;
  /** Why no VAT is charged. */
  reason: string;
};

export type ETotals = {
  lines?: number;
  allowances?: number;
  charges?: number;
  net?: number;
  tax?: number;
  gross?: number;
  paid?: number;
  rounding?: number;
  due?: number;
};

export type EAttachment = {
  name: string;
  description: string;
  mime: string;
  /** The file itself in base64, or nothing when the invoice only gives an address. */
  data: string;
  url: string;
};

/** One bank account to pay into. */
export type EAccount = { iban: string; bic: string; name: string };

/** What an invoice says, whichever of the two XML languages it is written in. */
export type EInvoice = {
  /** UBL is the XML of Peppol, CII that of ZUGFeRD and Factur-X; XRechnung allows both. */
  syntax: "UBL" | "CII";
  /** Identifier of the rules that the invoice follows. */
  profile: string;
  type: string;
  number: string;
  date: string;
  dueDate: string;
  deliveryDate: string;
  from: string;
  to: string;
  currency: string;
  /** Leitweg-ID or another reference the buyer gave. */
  buyerReference: string;
  order: string;
  contract: string;
  project: string;
  /** Numbers of earlier invoices that this one corrects or follows. */
  previous: readonly string[];
  notes: readonly string[];
  seller: EParty;
  buyer: EParty;
  payee: string;
  shipTo: EAddress;
  paymentCode: string;
  paymentReference: string;
  accounts: readonly EAccount[];
  /** Account that a direct debit is taken from, and the mandate for it. */
  debitIban: string;
  mandate: string;
  terms: string;
  adjustments: readonly EAdjustment[];
  taxes: readonly ETax[];
  totals: ETotals;
  lines: readonly ELine[];
  attachments: readonly EAttachment[];
};

/** Rules an XRechnung 3.0 names. */
export const XRECHNUNG_PROFILE =
  "urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0";

/** Names the format from the identifier in the file. */
export const formatName = ({ profile, syntax }: EInvoice): string => {
  const id = profile.toLowerCase();
  const xrechnung = /xrechnung[_:]?(\d+\.\d+)?/.exec(id);
  if (xrechnung) return `XRechnung${xrechnung[1] ? ` ${xrechnung[1]}` : ""}`;
  if (id.includes("peppol")) return "Peppol BIS Billing";
  if (id.includes("extended")) return "ZUGFeRD / Factur-X Extended";
  if (/basicwl/.test(id)) return "ZUGFeRD / Factur-X Basic WL";
  if (/minimum/.test(id)) return "ZUGFeRD / Factur-X Minimum";
  if (/basic/.test(id)) return "ZUGFeRD / Factur-X Basic";
  if (/comfort/.test(id)) return "ZUGFeRD 1.0 Comfort";
  if (id.includes("en16931"))
    return syntax === "CII"
      ? "ZUGFeRD / Factur-X EN 16931"
      : "European standard EN 16931";
  return syntax === "CII" ? "Cross Industry Invoice" : "UBL invoice";
};

/** Tells whether the format leaves out the items, so that German law doesn't see it as an e-invoice. */
export const isWithoutItems = ({ profile }: EInvoice): boolean =>
  /minimum|basicwl/i.test(profile);

/** Names of invoice types by their code in UNTDID 1001. */
const TYPES: Readonly<Record<string, string>> = {
  "326": "Partial invoice",
  "380": "Invoice",
  "381": "Credit note",
  "384": "Corrected invoice",
  "386": "Prepayment invoice",
  "389": "Self-billed invoice",
  "751": "Invoice information",
  "875": "Partial construction invoice",
  "876": "Partial final construction invoice",
  "877": "Final construction invoice",
};

/** Names a type of invoice. */
export const typeName = (code: string): string => TYPES[code] ?? "Invoice";

/** Units a small business uses most, by code; the first ones are offered in the generator. */
export const UNITS: Readonly<Record<string, string>> = {
  HUR: "hours",
  DAY: "days",
  C62: "pieces",
  LS: "flat rate",
  MON: "months",
  KGM: "kg",
  MTR: "m",
  MTK: "m²",
  MTQ: "m³",
  LTR: "liters",
  KMT: "km",
  KWH: "kWh",
};

/** Other codes seen on invoices. */
const MORE_UNITS: Readonly<Record<string, string>> = {
  H87: "pieces",
  EA: "each",
  XPP: "pieces",
  PCE: "pieces",
  XPK: "packages",
  XBX: "boxes",
  SET: "sets",
  PR: "pairs",
  MIN: "minutes",
  WEE: "weeks",
  ANN: "years",
  GRM: "g",
  TNE: "t",
  CMT: "cm",
  MMT: "mm",
  KTM: "km",
  P1: "%",
};

/** Writes a unit in words, or its code when it isn't a common one. */
export const unitName = (code: string): string =>
  UNITS[code] ?? MORE_UNITS[code] ?? code;

const PAYMENTS: Readonly<Record<string, string>> = {
  "1": "Agreed separately",
  "10": "Cash",
  "20": "Check",
  "30": "Bank transfer",
  "42": "Bank transfer",
  "48": "Card",
  "49": "Direct debit",
  "54": "Credit card",
  "55": "Debit card",
  "57": "Standing agreement",
  "58": "SEPA bank transfer",
  "59": "SEPA direct debit",
  "68": "Online payment",
  "97": "Settled between the companies",
};

/** Names a way to pay by its code in UNTDID 4461. */
export const paymentName = (code: string): string => PAYMENTS[code] ?? "";

/** Why a line has no VAT, by category; S is the ordinary case. */
export const CATEGORIES: Readonly<Record<string, string>> = {
  S: "VAT",
  Z: "Zero rate",
  E: "Exempt from VAT",
  AE: "Reverse charge",
  K: "Supply within the EU",
  G: "Export outside the EU",
  O: "Not subject to VAT",
  L: "Canary Islands tax",
  M: "Tax of Ceuta and Melilla",
};
