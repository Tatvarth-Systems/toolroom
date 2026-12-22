/** Finds numbers written in text, such as ₹1,25,000, -4.5 or 12.5%, and reads their values. */

/** How a number's digits are grouped: 1,234.56 (India, UK, US) or 1.234,56 (much of Europe). */
export type NumberStyle = "dot" | "comma";

export type FoundNumber = {
  value: number;
  /** The number as written, with a currency sign before it or a percent sign after it. */
  text: string;
  /** Where the digits start in the text. */
  index: number;
};

const PATTERNS: Record<NumberStyle, RegExp> = {
  dot: /\d+(?:,\d{2,3})*(?:\.\d+)?/g,
  comma: /\d+(?:[.\u00a0\u202f]\d{3})*(?:,\d+)?/g,
};

const CURRENCY = /^[₹$€£¥]$/u;

/** Reads the value of digits written in a given style. */
const readValue = (digits: string, style: NumberStyle): number =>
  Number(
    style === "dot"
      ? digits.replaceAll(",", "")
      : digits.replace(/[.\u00a0\u202f]/g, "").replace(",", "."),
  );

/** Lists the numbers in a text; with `skipJoined`, numbers stuck to a letter before them, as in A4 or COVID19, are left out. */
export const findNumbers = (
  text: string,
  style: NumberStyle = "dot",
  skipJoined = false,
): FoundNumber[] => {
  const found: FoundNumber[] = [];
  /** True when a minus sign sits just before `at` and isn't joined to a word or number, as in SKU-42 or 2024-01. */
  const standalone = (at: number): boolean =>
    /[-\u2212]/.test(text[at - 1] ?? "") &&
    !/[\p{L}\p{N}]/u.test(text[at - 2] ?? "");
  for (const match of text.matchAll(PATTERNS[style])) {
    const index = match.index;
    const before = text.slice(Math.max(0, index - 2), index);
    if (skipJoined && /[\p{L}_]$/u.test(before)) continue;
    const sign = standalone(index) ? text[index - 1] : "";
    const currency = CURRENCY.test(text[index - sign.length - 1] ?? "")
      ? text[index - sign.length - 1]
      : "";
    // A minus can also come before the currency sign, as in -₹50.
    const lead =
      !sign && currency && standalone(index - 1) ? text[index - 2] : "";
    const negative = Boolean(sign || lead);
    const percent = text[index + match[0].length] === "%" ? "%" : "";
    const value = readValue(match[0], style);
    found.push({
      value: negative ? -value : value,
      text: lead + currency + sign + match[0] + percent,
      index,
    });
  }
  return found;
};
