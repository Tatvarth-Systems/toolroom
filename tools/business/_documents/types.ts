/**
 * The document engine behind the invoice, quotation and other generators.
 *
 * What the visitor types is a DocumentDraft (all strings, exactly as typed). `buildView` turns it
 * into a DocumentView: finished text, ready to place. The on-screen preview, the print copy and the
 * PDF all draw the same view, so they can never show different figures.
 */

/** How the sale is treated for GST, which also decides the document's title. */
export type TaxMode =
  /** GST charged: a tax invoice. */
  | "gst"
  /** Exempt goods or a composition dealer: a bill of supply. */
  | "supply"
  /** Export, or supply to an SEZ. */
  | "export"
  /** Seller isn't registered for GST. */
  | "none";

export type Party = {
  name: string;
  address: string;
  gstin: string;
  /** Two-digit GST state code; a valid GSTIN wins over it. */
  state: string;
  email: string;
  phone: string;
};

export type DraftLine = {
  id: string;
  description: string;
  details: string;
  /** HSN code for goods, SAC for services. */
  code: string;
  quantity: string;
  unit: string;
  rate: string;
  /** Percent off this line. */
  discount: string;
  gstRate: string;
};

export type BankDetails = {
  accountName: string;
  accountNumber: string;
  ifsc: string;
  /** For payments from abroad; only shown on bills in other currencies. */
  swift: string;
  bankName: string;
};

/** Which labelled copies to produce; GST rules ask for three for goods and two for services. */
export type CopyChoice = "single" | "original" | "services" | "goods";

export type DocumentDraft = {
  mode: TaxMode;
  currency: string;
  seller: Party;
  /** PNG or JPEG data URLs, or blank. */
  logo: string;
  signature: string;
  signatory: string;
  buyer: Party;
  /** Destination country, for exports. */
  country: string;
  /** Delivery address, when it isn't the buyer's own. */
  shipTo: string;
  number: string;
  date: string;
  dueDate: string;
  reference: string;
  /** Two-digit state code; blank follows the buyer. */
  placeOfSupply: string;
  reverseCharge: boolean;
  composition: boolean;
  /** Export with IGST paid, instead of under a bond or LUT. */
  exportWithTax: boolean;
  lut: string;
  exchangeRate: string;
  pricesIncludeGst: boolean;
  roundOff: boolean;
  lines: DraftLine[];
  received: string;
  bank: BankDetails;
  upiId: string;
  notes: string;
  terms: string;
  accent: string;
  copies: CopyChoice;
};

export type ViewFact = { label: string; value: string };

export type ViewParty = {
  heading: string;
  name: string;
  lines: readonly string[];
};

export type ViewColumn = {
  key: string;
  label: string;
  align: "left" | "right" | "center";
  /** Share of the table's width; the shares of one table add up to 100. */
  width: number;
};

export type ViewTable = {
  columns: readonly ViewColumn[];
  rows: readonly Readonly<Record<string, string>>[];
};

export type ViewTotal = { label: string; value: string; strong?: boolean };

/** A finished document: every string is final and only needs placing on the page. */
export type DocumentView = {
  title: string;
  accent: string;
  logo: string;
  seller: ViewParty;
  facts: readonly ViewFact[];
  parties: readonly ViewParty[];
  /** Wording the law wants on the page, such as the export endorsement. */
  banner: string;
  items: ViewTable;
  totals: readonly ViewTotal[];
  words: string;
  /** Tax split by HSN and rate. */
  taxTable?: ViewTable;
  payment: readonly ViewFact[];
  upi?: { link: string; caption: string };
  notes: readonly { heading: string; text: string }[];
  signature: { above: string; image: string; below: string };
  /** Short reference repeated at the foot of every page. */
  footer: string;
};

/** One way to use a generator, e.g. Tax invoice or Bill of supply. */
export type DocumentMode = {
  value: TaxMode;
  label: string;
  title: string;
  hint: string;
};

/** What makes one generator different from another. */
export type DocumentConfig = {
  /** The tool's slug; its draft is stored under it. */
  slug: string;
  /** What the document is called in buttons and messages, e.g. "invoice". */
  noun: string;
  /** Start of a suggested number, e.g. "INV". */
  prefix: string;
  modes: readonly DocumentMode[];
  example: DocumentDraft;
};
