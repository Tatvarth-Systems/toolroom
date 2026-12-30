/**
 * The document engine behind the invoice, quotation, receipt and salary slip generators.
 *
 * What the visitor types is a draft (all strings, exactly as typed). A DocumentKind turns it into a
 * DocumentView: finished text, ready to place. The on-screen preview, the print copy and the PDF all
 * draw the same view, so they can never show different figures.
 *
 * Documents that list items (invoice, quotation, purchase order…) share one draft, DocumentDraft, and
 * differ only by their DocumentConfig. Others bring a draft and form of their own.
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
  /** Box the goods are in, e.g. "3" or "4-6"; only on packing slips. */
  box?: string;
  /** Net weight of the whole line in kilograms; only on packing slips. */
  weight?: string;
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

/** What every document has, whatever it is. */
export type BaseDraft = {
  /** Whoever makes the document; kept between documents when saving is on. */
  seller: Party;
  /** PNG or JPEG data URLs, or blank. */
  logo: string;
  signature: string;
  signatory: string;
  accent: string;
  date: string;
};

export type DocumentDraft = BaseDraft & {
  mode: TaxMode;
  /** Which of the config's variants this is, e.g. a debit note; blank means the first. */
  variant: string;
  currency: string;
  /** The other side: the customer, or the supplier on a purchase order. */
  buyer: Party;
  /** Destination country, for exports. */
  country: string;
  /** Delivery address, when it isn't the buyer's own. */
  shipTo: string;
  number: string;
  /** When payment is due, an offer ends or goods are wanted, depending on the document. */
  dueDate: string;
  /** Number and date of the document this one follows, such as the invoice a credit note corrects. */
  reference: string;
  referenceDate: string;
  /** Why the document is issued; one of the config's reasons. */
  reason: string;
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
  /** Percent of the total asked for before work starts. */
  advance: string;
  transporter: string;
  vehicle: string;
  ewayBill: string;
  /** Weight of the packed shipment in kilograms; only on packing slips. */
  grossWeight: string;
  bank: BankDetails;
  upiId: string;
  notes: string;
  terms: string;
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
  /** Names the table for screen readers. */
  label: string;
  columns: readonly ViewColumn[];
  rows: readonly Readonly<Record<string, string>>[];
};

export type ViewTotal = { label: string; value: string; strong?: boolean };

/** Paper a document is laid out for. */
export type Paper = "a4" | "letter";

/** A finished document: every string is final and only needs placing on the page. */
export type DocumentView = {
  /** A4 unless it says otherwise. */
  paper?: Paper;
  title: string;
  accent: string;
  logo: string;
  seller: ViewParty;
  facts: readonly ViewFact[];
  parties: readonly ViewParty[];
  /** Wording the law wants on the page, such as the export endorsement. */
  banner: string;
  /** One sentence that says it all, as on a rent receipt, where a table would be too much. */
  statement?: string;
  items?: ViewTable;
  totals: readonly ViewTotal[];
  words: string;
  /** A smaller second table: tax by HSN and rate, or spending by category. */
  taxTable?: ViewTable;
  payment: readonly ViewFact[];
  upi?: { link: string; caption: string };
  notes: readonly { heading: string; text: string }[];
  /** Set apart below the notes, such as "This is not a tax invoice". */
  disclaimer: string;
  /** `stamp` leaves a marked space for a revenue stamp; `none` leaves no room to sign at all. */
  signature: {
    above: string;
    image: string;
    below: string;
    stamp?: boolean;
    none?: boolean;
  };
  /** Where the other side signs, e.g. "Accepted by"; blank for none. */
  counterSign: string;
  /** Short reference repeated at the foot of every page. */
  footer: string;
};

/** One way to use a generator, e.g. Tax invoice or Bill of supply. */
export type DocumentMode = {
  value: TaxMode;
  label: string;
  title: string;
  hint: string;
  /** Shows GSTINs even though no GST is worked out. */
  optionalGstin?: boolean;
};

/** A field's name on the form and on paper. */
export type FieldLabel = { form: string; paper: string };

/** A close relative made with the same form, e.g. a debit note beside a credit note. */
export type DocumentVariant = {
  value: string;
  label: string;
  /** Replaces the mode's title. */
  title: string;
  hint: string;
  prefix: string;
  totalLabel: string;
  reasons?: readonly string[];
};

/** What makes one item-based document different from another. */
export type DocumentConfig = {
  /** The tool's slug; its draft is stored under it. */
  slug: string;
  /** What the document is called in buttons and messages, e.g. "invoice". */
  noun: string;
  /** Start of a suggested number, e.g. "INV". */
  prefix: string;
  modes: readonly DocumentMode[];
  variants?: readonly DocumentVariant[];
  /** The tax invoice itself, with the choices and wording only it needs. */
  invoice?: boolean;
  /** Follows GST's rules for numbers and HSN codes, and shows tax by HSN. */
  statutory?: boolean;
  /** Our side is the buyer, as on a purchase order. */
  issuerBuys?: boolean;
  party: {
    /** Form section, e.g. "Customer". */
    section: string;
    /** Heading on paper, e.g. "Bill to". */
    heading: string;
    /** Word used in messages, e.g. "customer". */
    word: string;
  };
  totalLabel?: string;
  /** The second date; `prefill` sets it on new documents too, not only in the example. */
  due?: FieldLabel & { days: number; prefill?: boolean };
  reference: FieldLabel & { date?: FieldLabel; required?: boolean };
  reasons?: readonly string[];
  /** Amount received, bank details and UPI; "advance" prints them only when an advance is asked for. */
  payment?: boolean | "advance";
  /** Asking for part of the total up front. */
  advance?: boolean;
  /** Vehicle, transporter and e-way bill. */
  transport?: boolean;
  /** Lists box numbers and weights, and never shows a price. */
  packing?: boolean;
  /** Leaves prices off the page when none are typed. */
  optionalPrices?: boolean;
  copySet?: "invoice" | "challan";
  counterSign?: string;
  disclaimer?: string;
  /** Reminders only this document needs. */
  check?: (draft: DocumentDraft) => readonly string[];
  example: DocumentDraft;
};
