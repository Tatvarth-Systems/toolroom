import type { BaseDraft, Paper, Party } from "../_documents/types";

/** How tax appears on the document. */
export type TaxMode =
  /** No tax is charged or mentioned. */
  | "none"
  /** Tax is added to the prices, or already in them. */
  | "tax"
  /** The customer reports the tax instead of the seller. */
  | "reverse";

export type BillingLine = {
  id: string;
  description: string;
  details: string;
  quantity: string;
  unit: string;
  rate: string;
  /** Percent of the main tax, then of the second one where two apply. */
  tax: string;
  tax2: string;
};

/** What the visitor types on an invoice or estimate that isn't tied to one country, exactly as typed. */
export type BillingDraft = BaseDraft & {
  paper: Paper;
  /** Heading of the document; blank follows the kind of document and the currency. */
  title: string;
  currency: string;
  /** Tax number with its name, e.g. "VAT GB123456789". */
  taxNumber: string;
  buyer: Party;
  buyerTaxNumber: string;
  shipTo: string;
  number: string;
  /** When payment is due, or the last day an estimate stands. */
  dueDate: string;
  /** Day the goods or services were supplied, when it isn't the date of the document. */
  supplyDate: string;
  /** The customer's order number, or the estimate this follows. */
  reference: string;
  taxMode: TaxMode;
  taxName: string;
  /** A second tax beside the first, such as PST in Canada; blank for none. */
  taxName2: string;
  pricesIncludeTax: boolean;
  lines: BillingLine[];
  discount: string;
  discountKind: "percent" | "amount";
  paid: string;
  /** Percent of the total asked for before work starts. */
  deposit: string;
  /** Bank details or a payment link, as free text because every country writes them differently. */
  howToPay: string;
  notes: string;
  terms: string;
};

/** What makes one billing document different from another. */
export type BillingConfig = {
  /** The tool's slug; its draft is stored under it. */
  slug: string;
  /** What the document is called in buttons and messages. */
  noun: string;
  title: string;
  /** Start of a suggested number, e.g. "INV". */
  prefix: string;
  /** Heading over the customer's name on paper. */
  buyerHeading: string;
  totalLabel: string;
  due: { form: string; paper: string; days: number };
  reference: { form: string; paper: string };
  /** Asks to be paid: amount paid so far, balance due and how to pay. */
  bill: boolean;
  /** Where the customer signs to agree. */
  counterSign: string;
  /** Items, notes and terms of the example; the rest suits the visitor's region. */
  example: Pick<BillingDraft, "lines" | "notes" | "terms" | "deposit">;
};
