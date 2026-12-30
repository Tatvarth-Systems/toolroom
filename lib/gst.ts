import { roundTo } from "./money";

/**
 * GST rates in everyday use, most common first. 18, 5 and 40 are the slabs set by the 56th GST Council
 * meeting from 22 September 2025; 3 covers gold and silver, 0.25 rough diamonds
 * and 1.5 other diamonds. Checked on 30 December 2026 in West Bengal's consolidated rate chart.
 */
export const GST_RATES = [18, 5, 40, 3, 1.5, 0.25, 0] as const;

/**
 * The two old slabs, still needed for older invoices. 28% ended for everything on 1 February 2026;
 * 12% survives for some bricks and roofing tiles (Notification 14/2025-Central Tax (Rate)).
 */
export const OLD_GST_RATES = [12, 28] as const;

/** Whether seller and place of supply are in the same state (CGST + SGST) or not (IGST). */
export type GstSupply = "intra" | "inter";

export type GstBreakup = {
  /** Value before GST. */
  taxable: number;
  cgst: number;
  /** State tax; called UTGST in union territories without a legislature. */
  sgst: number;
  igst: number;
  /** All GST added together. */
  tax: number;
  /** What the buyer pays. */
  total: number;
};

/** Puts the parts of a GST breakup together from a taxable value and its tax. */
const breakup = (
  taxable: number,
  supply: GstSupply,
  tax: number,
): GstBreakup => {
  const half = supply === "intra" ? roundTo(tax / 2) : 0;
  return {
    taxable,
    cgst: half,
    sgst: half,
    igst: supply === "inter" ? tax : 0,
    tax,
    total: roundTo(taxable + tax),
  };
};

/** Adds GST to a value before tax; CGST and SGST are each rounded to the paisa, so they always match. */
export const addGst = (
  amount: number,
  rate: number,
  supply: GstSupply,
): GstBreakup => {
  const taxable = roundTo(amount);
  const tax =
    supply === "intra"
      ? roundTo(roundTo((taxable * rate) / 200) * 2)
      : roundTo((taxable * rate) / 100);
  return breakup(taxable, supply, tax);
};

/** Takes GST out of a price that already includes it; the parts always add back to the price given. */
export const removeGst = (
  price: number,
  rate: number,
  supply: GstSupply,
): GstBreakup => {
  const total = roundTo(price);
  const tax =
    supply === "intra"
      ? roundTo(roundTo((total * rate) / (2 * (100 + rate))) * 2)
      : roundTo((total * rate) / (100 + rate));
  return breakup(roundTo(total - tax), supply, tax);
};
