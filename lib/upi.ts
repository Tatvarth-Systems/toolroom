export type UpiRequest = {
  /** UPI ID of whoever receives the money, e.g. shop@bank. */
  id: string;
  /** Name of the receiver. Since June 2025 apps show the bank's own record of it instead. */
  name: string;
  /** Fixed amount in rupees; leave out to let the payer type it. */
  amount?: number;
  /** Short note that goes with the payment. */
  note?: string;
};

/** Tidies a typed UPI ID: spaces out, small letters, since some apps stumble over capitals. */
export const normaliseUpiId = (text: string): string =>
  text.replace(/\s/g, "").toLowerCase();

/** Says whether text has the shape of a UPI ID. It can't tell whether the ID exists. */
export const isUpiId = (text: string): boolean =>
  /^[a-z0-9][a-z0-9._-]{1,254}@[a-z][a-z0-9]{1,63}$/.test(normaliseUpiId(text));

/**
 * Builds a upi://pay link as set out in NPCI's UPI linking specification. Spaces are written
 * as %20, because some payment apps show a plus sign as it is.
 */
export const buildUpiLink = ({ id, name, amount, note }: UpiRequest): string =>
  [
    `pa=${normaliseUpiId(id)}`,
    `pn=${encodeURIComponent(name.trim())}`,
    amount !== undefined && amount > 0 && `am=${amount.toFixed(2)}`,
    "cu=INR",
    note?.trim() && `tn=${encodeURIComponent(note.trim())}`,
  ]
    .filter(Boolean)
    .join("&")
    .replace(/^/, "upi://pay?");
