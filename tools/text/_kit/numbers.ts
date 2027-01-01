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

// Grouped digits end in a group of three: 10,20,30 is a list of three numbers, and 31.12.2026 a date.
const PATTERNS: Record<NumberStyle, RegExp> = {
  dot: /(?:\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3}|\d+)(?!\d)(?:\.\d+)?|(?<![\p{L}\d.])\.\d+/gu,
  comma:
    /(?:\d{1,3}(?:[.\u00a0\u202f]\d{3})+|\d+)(?!\d)(?:,\d+)?|(?<![\p{L}\d,]),\d+/gu,
};

/** A minus that isn't joined to a word or number before it, as it would be in SKU-42 or 2024-01. */
const MINUS = String.raw`(?<![\p{L}\p{N}])[-\u2212]`;
/** What can stand right before a number: a minus, a currency, or both in either order. */
const LEAD = new RegExp(
  `(?:${MINUS})?(?:[₹$€£¥]|(?<![\\p{L}\\p{N}])(?:Rs\\.?|INR|USD|EUR|GBP|AED))[ \\u00a0\\u202f]?[-\\u2212]?$|${MINUS}$`,
  "iu",
);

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
  for (const match of text.matchAll(PATTERNS[style])) {
    const index = match.index;
    const before = text.slice(Math.max(0, index - 12), index);
    const lead = LEAD.exec(before)?.[0] ?? "";
    if (skipJoined && !lead && /[\p{L}_]$/u.test(before)) continue;
    const negative = /[-\u2212]/.test(lead);
    const percent = text[index + match[0].length] === "%" ? "%" : "";
    const value = readValue(match[0], style);
    found.push({
      value: negative ? -value : value,
      text: lead + match[0] + percent,
      index,
    });
  }
  return found;
};
