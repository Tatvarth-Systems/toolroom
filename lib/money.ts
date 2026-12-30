/** Number formatting locale per currency, so ₹ groups as 1,20,000 and £ as 120,000. */
const CURRENCY_LOCALES: Readonly<Record<string, string>> = {
  INR: "en-IN",
  USD: "en-US",
  GBP: "en-GB",
  CAD: "en-CA",
  AUD: "en-AU",
  EUR: "en-IE",
  NZD: "en-NZ",
  SGD: "en-SG",
  AED: "en-AE",
};

const formatters = new Map<string, Intl.NumberFormat>();

/** Returns a cached number formatter; building one per render is slow. */
const formatter = (
  locale: string,
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat => {
  const key = `${locale}${JSON.stringify(options)}`;
  const cached = formatters.get(key);
  if (cached) return cached;
  const created = new Intl.NumberFormat(locale, options);
  formatters.set(key, created);
  return created;
};

let plainLocale = "en-IN";

/**
 * Returns the digit grouping for plain numbers: Indian (10,00,000) on the server, and what
 * `setNumberLocale` chose in the browser.
 */
export const numberLocale = (): string => plainLocale;

/** Sets the digit grouping for plain numbers. Call it only once the page has hydrated, or the text won't match the server's. */
export const setNumberLocale = (locale: string): void => {
  plainLocale = locale;
};

/** Returns the number locale used for a currency. */
export const currencyLocale = (currency: string): string =>
  CURRENCY_LOCALES[currency] ?? "en-US";

/** Rounds to a number of decimals, halves away from zero, without binary-float surprises such as 1.005 → 1. */
export const roundTo = (value: number, decimals = 2): number => {
  if (!Number.isFinite(value)) return value;
  const factor = 10 ** decimals;
  const scaled = Math.abs(value) * factor;
  // The tiny nudge lifts values like 100.49999999999999 (really 100.5) back over the half.
  const rounded = Math.round(scaled * (1 + Number.EPSILON * 4));
  return rounded === 0 ? 0 : (Math.sign(value) * rounded) / factor;
};

/** Formats money in its currency's own style, dropping ".00" from whole amounts unless told to keep it. */
export const formatMoney = (
  value: number,
  currency = "INR",
  { fixed = false }: { fixed?: boolean } = {},
): string =>
  formatter(currencyLocale(currency), {
    style: "currency",
    currency,
    // Writes R 1,200 for rand; the usual form would be the code ZAR.
    ...(currency === "ZAR" && { currencyDisplay: "narrowSymbol" }),
    trailingZeroDisplay: fixed ? "auto" : "stripIfInteger",
  } as Intl.NumberFormatOptions).format(value === 0 ? 0 : value);

/** Formats rupees rounded to the paisa, the usual way calculators show an answer. */
export const formatRupees = (value: number): string =>
  formatMoney(roundTo(value));

/** Formats an amount with two decimals and its currency's digit grouping but no symbol, for table columns. */
export const formatAmount = (value: number, currency = "INR"): string =>
  formatter(currencyLocale(currency), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value === 0 ? 0 : value);

/** Formats a plain number with up to the given decimals, grouped the way it is usual where the visitor lives. */
export const formatNumber = (
  value: number,
  maximumFractionDigits = 2,
  locale = numberLocale(),
): string =>
  formatter(locale, { maximumFractionDigits }).format(value === 0 ? 0 : value);

/** Formats a percentage such as 33.33%; the value is already in percent, not a fraction. */
export const formatPercent = (value: number, decimals = 2): string =>
  `${formatNumber(roundTo(value, decimals), decimals)}%`;

/** Parses a typed amount, ignoring currency signs, spaces and any digit grouping, with a decimal point or comma; undefined when it isn't a number. */
export const parseAmount = (text: string): number | undefined => {
  const bare = text
    .replace(/[\s₹$£€%'’]|^\s*(?:rs\.?|aed|chf|r(?=[\s\d]))/gi, "")
    // Copied figures often use the proper minus sign.
    .replace("−", "-");
  // No style of grouping ends in one or two digits, so 12,50 and 1.234,56 have a decimal comma.
  const cleaned = /^[^,]*,\d{1,2}$/.test(bare)
    ? bare.replaceAll(".", "").replace(",", ".")
    : bare.replaceAll(",", "");
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(cleaned)) return undefined;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : undefined;
};

export type NumberRules = {
  min?: number;
  max?: number;
  /** Rejects the minimum itself, e.g. a price that must be more than 0. */
  exclusiveMin?: boolean;
  /** Rejects the maximum itself, e.g. a margin that must stay under 100%. */
  exclusiveMax?: boolean;
  integer?: boolean;
  /** Digit grouping of the limits in messages; the visitor's unless set. */
  locale?: string;
};

/** Reads a number field: the value when it is usable, or a short message saying what to fix. Blank gives neither. */
export const readNumber = (
  text: string,
  rules: NumberRules = {},
): { value?: number; error?: string } => {
  if (!text.trim()) return {};
  const value = parseAmount(text);
  if (value === undefined) return { error: "Enter a number" };
  const { min = 0, max, exclusiveMin, exclusiveMax, integer, locale } = rules;
  /** Writes a limit for a message. */
  const limit = (number: number): string => formatNumber(number, 2, locale);
  if (exclusiveMin ? value <= min : value < min) {
    return {
      error: exclusiveMin
        ? `Must be more than ${limit(min)}`
        : min === 0
          ? "Can't be negative"
          : `Must be ${limit(min)} or more`,
    };
  }
  if (max !== undefined && (exclusiveMax ? value >= max : value > max)) {
    return {
      error: exclusiveMax
        ? `Must be less than ${limit(max)}`
        : `Must be ${limit(max)} or less`,
    };
  }
  if (integer && !Number.isInteger(value))
    return { error: "Enter a whole number" };
  return { value };
};
