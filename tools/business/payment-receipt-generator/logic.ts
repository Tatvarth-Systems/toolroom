import { addGst, removeGst, type GstBreakup, type GstSupply } from "@/lib/gst";
import { readNumber, roundTo } from "@/lib/money";

import { partyState } from "../_documents/draft";
import type { BaseDraft, Party } from "../_documents/types";

/** A plain receipt for money received, or the receipt voucher GST asks for on an advance. */
export type ReceiptKind = "plain" | "voucher";

/** Choice for a place of supply that can't be known yet; GST then treats the sale as inter-state. */
export const PLACE_UNKNOWN = "unknown";

export const METHODS = [
  "UPI",
  "Bank transfer",
  "Cash",
  "Cheque",
  "Card",
  "Other",
] as const;

/** What the visitor types, exactly as typed. */
export type ReceiptDraft = BaseDraft & {
  kind: ReceiptKind;
  buyer: Party;
  number: string;
  amount: string;
  method: string;
  /** UTR, UPI reference or cheque number. */
  transaction: string;
  purpose: string;
  invoice: string;
  invoiceDate: string;
  /** What was owed before this payment; blank leaves the balance off. */
  owed: string;
  gstRate: string;
  /** Two-digit state code, blank to follow the customer, or PLACE_UNKNOWN. */
  placeOfSupply: string;
  reverseCharge: boolean;
  /** Leaves a space for a revenue stamp. */
  stamp: boolean;
  notes: string;
};

export type ReceiptFigures = {
  amount: number;
  /** Undefined when the visitor didn't say what was owed. */
  balance: number | undefined;
  rate: number;
  supply: GstSupply;
  /** Two-digit state code, or blank when not known. */
  place: string;
  tax: GstBreakup;
};

/**
 * Works out the balance and, for a receipt voucher, the GST inside the advance. The amount received
 * includes the tax, except under reverse charge, where the customer pays the tax themselves.
 */
export const readReceipt = (draft: ReceiptDraft): ReceiptFigures => {
  const amount = roundTo(readNumber(draft.amount).value ?? 0);
  const owed = readNumber(draft.owed).value;
  const rate = readNumber(draft.gstRate).value ?? 0;
  const from = partyState(draft.seller);
  const unknown = draft.placeOfSupply === PLACE_UNKNOWN;
  const place = unknown
    ? ""
    : draft.placeOfSupply || partyState(draft.buyer) || from;
  const supply: GstSupply =
    unknown || (from && place && from !== place) ? "inter" : "intra";
  return {
    amount,
    balance: owed === undefined ? undefined : roundTo(owed - amount),
    rate,
    supply,
    place,
    tax: (draft.reverseCharge ? addGst : removeGst)(amount, rate, supply),
  };
};
