import { checkIban, type IbanCheck } from "../_kit/iban";

/** The most IBANs checked in one go. */
export const MAX_IBANS = 5000;

export type IbanRow = IbanCheck & { repeated: boolean };

export type IbanReport = { rows: readonly IbanRow[]; skipped: number };

/** Checks every IBAN in a pasted list, one on each line, and marks the repeats. */
export const checkIbanList = (text: string): IbanReport => {
  const entries = text
    .split(/[\n\r,;\t]+/)
    .map((entry) => entry.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  return {
    rows: entries.slice(0, MAX_IBANS).map((entry) => {
      const row = checkIban(entry);
      const repeated = seen.has(row.iban);
      seen.add(row.iban);
      return { ...row, repeated };
    }),
    skipped: Math.max(0, entries.length - MAX_IBANS),
  };
};
