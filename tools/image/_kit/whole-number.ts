import { numberLocale } from "@/lib/money";

/** Reads a typed whole number between two limits. Gives undefined for an empty box, or a sentence when it is wrong. */
export const readWhole = (
  text: string,
  low: number,
  high: number,
): { value?: number; error?: string } => {
  const plain = text.replace(/[\s,]/g, "");
  if (!plain) return {};
  const value = Number(plain);
  return Number.isInteger(value) && value >= low && value <= high
    ? { value }
    : {
        error: `Enter a whole number from ${low} to ${high.toLocaleString(numberLocale())}.`,
      };
};

/** Reads a typed number that may have decimals. */
export const readDecimal = (
  text: string,
  low: number,
  high: number,
): { value?: number; error?: string } => {
  const plain = text.replace(/[\s,]/g, "");
  if (!plain) return {};
  const value = Number(plain);
  return value >= low && value <= high
    ? { value }
    : {
        error: `Enter a number from ${low} to ${high.toLocaleString(numberLocale())}.`,
      };
};
