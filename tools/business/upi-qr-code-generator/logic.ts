import { readNumber } from "@/lib/money";
import { buildUpiLink, isUpiId } from "@/lib/upi";

/** Longest note kept in the code; longer ones make the QR dense and hard to scan. */
export const MAX_NOTE = 50;

export type UpiForm = {
  id: string;
  name: string;
  amount: string;
  note: string;
};

export type UpiResult = {
  /** The payment link inside the QR code, once the ID and name are usable. */
  link?: string;
  amount?: number;
  errors: { id?: string; amount?: string };
};

/** Checks the form and builds the payment link when there is enough to pay someone. */
export const readUpiForm = ({ id, name, amount, note }: UpiForm): UpiResult => {
  const read = readNumber(amount, { exclusiveMin: true });
  const errors = {
    id:
      id.trim() && !isUpiId(id)
        ? "A UPI ID looks like name@bank, with no spaces"
        : undefined,
    amount: read.error,
  };
  const ready = isUpiId(id) && name.trim() !== "" && !read.error;
  return {
    link: ready
      ? buildUpiLink({ id, name, amount: read.value, note })
      : undefined,
    amount: read.value,
    errors,
  };
};
