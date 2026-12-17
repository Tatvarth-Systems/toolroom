import { addGst, removeGst, type GstSupply } from "@/lib/gst";
import { readNumber, roundTo } from "@/lib/money";

import { partyState } from "./draft";
import type { DocumentDraft, DraftLine } from "./types";

export type ComputedLine = {
  quantity: number;
  /** Price of one unit before GST and before the discount. */
  unitRate: number;
  discount: number;
  gstRate: number;
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  tax: number;
  total: number;
};

/** Tax added up for one HSN or SAC code at one rate. */
export type TaxGroup = {
  code: string;
  rate: number;
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  tax: number;
};

export type DocumentTotals = {
  lines: readonly ComputedLine[];
  groups: readonly TaxGroup[];
  /** Whether GST is worked out at all for this document. */
  hasGst: boolean;
  supply: GstSupply;
  /** Two-digit code of the place of supply, or blank when it isn't known. */
  place: string;
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  tax: number;
  roundOff: number;
  /** What the buyer pays the seller in all. */
  total: number;
  received: number;
  balance: number;
};

/** Union territories that charge UTGST in place of SGST. */
const UTGST_CODES: ReadonlySet<string> = new Set([
  "04",
  "26",
  "31",
  "35",
  "38",
  "97",
]);

/** Names the state half of the tax: UTGST in union territories without their own legislature. */
export const stateTaxName = (place: string): string =>
  UTGST_CODES.has(place) ? "UTGST" : "SGST";

/** Says whether GST is charged on this kind of document. */
export const chargesGst = (draft: DocumentDraft): boolean =>
  draft.mode === "gst" || (draft.mode === "export" && draft.exportWithTax);

/** Reads and checks a line's numbers; blank quantity counts as 1 and anything unusable as 0. */
export const readLine = (line: DraftLine) => {
  const quantity = readNumber(line.quantity);
  const rate = readNumber(line.rate);
  const discount = readNumber(line.discount, { max: 100 });
  return { quantity, rate, discount };
};

/** Works out one line: discount off first, then GST on what is left. */
const computeLine = (
  draft: DocumentDraft,
  line: DraftLine,
  supply: GstSupply,
): ComputedLine => {
  const read = readLine(line);
  const quantity = read.quantity.error ? 0 : (read.quantity.value ?? 1);
  const rate = read.rate.value ?? 0;
  const discount = read.discount.value ?? 0;
  const gstRate = chargesGst(draft) ? (readNumber(line.gstRate).value ?? 0) : 0;
  const inclusive = draft.pricesIncludeGst && gstRate > 0;
  const net = quantity * rate * (1 - discount / 100);
  const { total, ...tax } = (inclusive ? removeGst : addGst)(
    net,
    gstRate,
    supply,
  );
  return {
    ...tax,
    total,
    quantity,
    discount,
    gstRate,
    unitRate: inclusive ? rate / (1 + gstRate / 100) : rate,
  };
};

/** Adds up one figure over many rows, rounded to the paisa so float dust can't build up. */
const sumOf = <T>(rows: readonly T[], pick: (row: T) => number): number =>
  roundTo(rows.reduce((total, row) => total + pick(row), 0));

/** Gathers lines by HSN or SAC code and rate, in the order they first appear. */
const groupTax = (
  draft: DocumentDraft,
  lines: readonly ComputedLine[],
): TaxGroup[] => {
  const groups = new Map<string, ComputedLine[]>();
  lines.forEach((line, index) => {
    const key = `${draft.lines[index].code.trim()}|${line.gstRate}`;
    groups.set(key, [...(groups.get(key) ?? []), line]);
  });
  return [...groups].map(([key, rows]) => ({
    code: key.slice(0, key.lastIndexOf("|")),
    rate: rows[0].gstRate,
    taxable: sumOf(rows, (row) => row.taxable),
    cgst: sumOf(rows, (row) => row.cgst),
    sgst: sumOf(rows, (row) => row.sgst),
    igst: sumOf(rows, (row) => row.igst),
    tax: sumOf(rows, (row) => row.tax),
  }));
};

/**
 * Adds up a whole document. Under reverse charge the tax is shown but left out of what the buyer pays
 * the seller. When the issuer is the buyer, the two sides swap: goods come from the other party's state.
 */
export const computeTotals = (
  draft: DocumentDraft,
  { issuerBuys = false }: { issuerBuys?: boolean } = {},
): DocumentTotals => {
  const [from, to] = issuerBuys
    ? [draft.buyer, draft.seller]
    : [draft.seller, draft.buyer];
  const sellerState = partyState(from);
  const place =
    draft.mode === "export"
      ? ""
      : draft.placeOfSupply || partyState(to) || sellerState;
  const supply: GstSupply =
    draft.mode === "export" || (sellerState && place && sellerState !== place)
      ? "inter"
      : "intra";
  const lines = draft.lines.map((line) => computeLine(draft, line, supply));
  const taxable = sumOf(lines, (line) => line.taxable);
  const tax = sumOf(lines, (line) => line.tax);
  const payable = roundTo(
    taxable + (draft.mode === "gst" && draft.reverseCharge ? 0 : tax),
  );
  // Whole-rupee rounding is an Indian habit; other currencies keep their cents.
  const total =
    draft.roundOff && draft.currency === "INR" ? Math.round(payable) : payable;
  const received = readNumber(draft.received).value ?? 0;

  return {
    lines,
    groups: groupTax(draft, lines),
    hasGst: chargesGst(draft),
    supply,
    place,
    taxable,
    cgst: sumOf(lines, (line) => line.cgst),
    sgst: sumOf(lines, (line) => line.sgst),
    igst: sumOf(lines, (line) => line.igst),
    tax,
    roundOff: roundTo(total - payable),
    total,
    received,
    balance: roundTo(total - received),
  };
};
