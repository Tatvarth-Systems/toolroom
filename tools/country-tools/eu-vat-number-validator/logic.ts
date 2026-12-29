import { EU_COUNTRIES } from "../_kit/eu";
import { CHECKS } from "./check-digits";

/** The most numbers checked in one go. */
export const MAX_NUMBERS = 5000;

/** Format of the number after the country code, with the words that describe it. */
type VatFormat = { pattern: RegExp; text: string; example: string };

/** Formats by the prefix that VAT numbers use; Greece has EL, and Northern Ireland XI for trade in goods. */
export const VAT_FORMATS: Readonly<Record<string, VatFormat>> = {
  AT: { pattern: /^U\d{8}$/, text: "U and 8 digits", example: "ATU13585627" },
  BE: {
    pattern: /^[01]\d{9}$/,
    text: "10 digits, the first 0 or 1",
    example: "BE0428759497",
  },
  BG: {
    pattern: /^\d{9,10}$/,
    text: "9 or 10 digits",
    example: "BG175074752",
  },
  HR: { pattern: /^\d{11}$/, text: "11 digits", example: "HR33392005961" },
  CY: {
    pattern: /^\d{8}[A-Z]$/,
    text: "8 digits and a letter",
    example: "CY10259033P",
  },
  CZ: {
    pattern: /^([0-8]\d{7}|\d{9,10})$/,
    text: "8, 9 or 10 digits",
    example: "CZ25123891",
  },
  DK: { pattern: /^[1-9]\d{7}$/, text: "8 digits", example: "DK13585628" },
  EE: { pattern: /^\d{9}$/, text: "9 digits", example: "EE100931558" },
  FI: { pattern: /^\d{8}$/, text: "8 digits", example: "FI20774740" },
  FR: {
    pattern: /^[A-HJ-NP-Z\d]{2}\d{9}$/,
    text: "2 letters or digits and 9 digits",
    example: "FR40303265045",
  },
  DE: { pattern: /^[1-9]\d{8}$/, text: "9 digits", example: "DE136695976" },
  EL: { pattern: /^\d{9}$/, text: "9 digits", example: "EL094259216" },
  HU: { pattern: /^\d{8}$/, text: "8 digits", example: "HU12892312" },
  IE: {
    pattern: /^(\d{7}[A-W][A-IW]?|\d[A-Z+*]\d{5}[A-W])$/,
    text: "7 digits and 1 or 2 letters",
    example: "IE6433435F",
  },
  IT: { pattern: /^\d{11}$/, text: "11 digits", example: "IT00743110157" },
  LV: { pattern: /^\d{11}$/, text: "11 digits", example: "LV40003521600" },
  LT: {
    pattern: /^(\d{9}|\d{12})$/,
    text: "9 or 12 digits",
    example: "LT119511515",
  },
  LU: { pattern: /^\d{8}$/, text: "8 digits", example: "LU15027442" },
  MT: { pattern: /^[1-9]\d{7}$/, text: "8 digits", example: "MT11679112" },
  NL: {
    pattern: /^\d{9}B(0[1-9]|[1-9]\d)$/,
    text: "9 digits, B and 2 digits",
    example: "NL004495445B01",
  },
  PL: { pattern: /^\d{10}$/, text: "10 digits", example: "PL8567346215" },
  PT: { pattern: /^[1-9]\d{8}$/, text: "9 digits", example: "PT501964843" },
  RO: {
    pattern: /^[1-9]\d{1,9}$/,
    text: "2 to 10 digits",
    example: "RO18547290",
  },
  SK: { pattern: /^[1-9]\d{9}$/, text: "10 digits", example: "SK2022749619" },
  SI: { pattern: /^[1-9]\d{7}$/, text: "8 digits", example: "SI50223054" },
  ES: {
    pattern: /^[A-Z\d]\d{7}[A-Z\d]$/,
    text: "9 characters, with a letter first, last or both",
    example: "ESB58378431",
  },
  SE: {
    pattern: /^\d{10}(0[1-9]|[1-9]\d)$/,
    text: "12 digits, usually ending in 01",
    example: "SE123456789701",
  },
  XI: {
    pattern: /^(\d{9}|\d{12}|GD[0-4]\d{2}|HA[5-9]\d{2})$/,
    text: "9 digits, as in the rest of the UK",
    example: "XI110305878",
  },
};

/** Returns the country a prefix stands for. */
export const vatCountry = (prefix: string): string =>
  prefix === "XI"
    ? "Northern Ireland"
    : (EU_COUNTRIES.find(
        ({ code }) => code === (prefix === "EL" ? "GR" : prefix),
      )?.name ?? prefix);

export type VatRow = {
  /** With its prefix and without spaces when it could be read, otherwise as typed. */
  number: string;
  valid: boolean;
  country?: string;
  /** Whether check digits were compared; some kinds of number have none that are public. */
  checked: boolean;
  problem?: string;
  /** The same number with an obvious slip put right. */
  suggestion?: string;
  repeated: boolean;
};

export type VatReport = { rows: readonly VatRow[]; skipped: number };

/** Puts right what people often leave out, if the result then passes. */
const suggest = (prefix: string, body: string): string | undefined => {
  const tries =
    prefix === "BE" && /^\d{9}$/.test(body)
      ? [`0${body}`]
      : prefix === "SE" && /^\d{10}$/.test(body)
        ? [`${body}01`]
        : prefix === "AT" && /^\d{8}$/.test(body)
          ? [`U${body}`]
          : prefix === "RO" && /^0+\d+$/.test(body)
            ? [body.replace(/^0+/, "")]
            : [];
  const fixed = tries.find(
    (text) =>
      VAT_FORMATS[prefix].pattern.test(text) && CHECKS[prefix](text) !== false,
  );
  return fixed && `${prefix}${fixed}`;
};

/** Checks one VAT number; `assumed` is the prefix for numbers written without one. */
export const checkVatNumber = (
  text: string,
  assumed = "",
): Omit<VatRow, "repeated"> => {
  const cleaned = text
    .toUpperCase()
    .replace(/[\s./_·-]/g, "")
    .replace(/^(VAT|USTIDNR|USTID|TVA|IVA|BTW|MWST)(NO|NR)?:?(?=[A-Z]{2})/, "");
  /** Reports a number that can't be right. */
  const fail = (problem: string, suggestion?: string) => ({
    number: cleaned || text.trim(),
    valid: false,
    checked: false,
    problem,
    suggestion,
  });
  if (cleaned.startsWith("GB"))
    return fail(
      "UK numbers left the EU system in 2021. Check them on GOV.UK. Only Northern Ireland still has numbers with XI, for goods",
    );
  if (cleaned.startsWith("GR") && /^\d{9}$/.test(cleaned.slice(2))) {
    const greek = `EL${cleaned.slice(2)}`;
    return fail(
      "Greek VAT numbers start with EL, not GR",
      CHECKS.EL(greek.slice(2)) ? greek : undefined,
    );
  }
  const own = cleaned.slice(0, 2);
  // Spanish and French numbers can start with letters, so a known prefix comes first.
  const prefix = VAT_FORMATS[own] ? own : assumed;
  const format = VAT_FORMATS[prefix];
  if (!format)
    return fail(
      /^[A-Z]{2}/.test(cleaned)
        ? `${own} isn't the prefix of an EU country`
        : "Add the two letters of the country in front, or choose the country above",
    );
  const body = prefix === own ? cleaned.slice(2) : cleaned;
  const number = `${prefix}${body}`;
  const country = vatCountry(prefix);
  if (!format.pattern.test(body))
    return {
      ...fail(
        `A number from ${country} has ${format.text} after ${prefix}, such as ${format.example}`,
        suggest(prefix, body),
      ),
      number,
      country,
    };
  const result = CHECKS[prefix](body);
  return result === false
    ? {
        ...fail(
          "The check digits don't match. A character is wrong, or two are swapped",
        ),
        number,
        country,
      }
    : { number, valid: true, country, checked: result === true };
};

/** Checks every number in a pasted list and marks the repeats. */
export const checkVatList = (text: string, assumed = ""): VatReport => {
  const entries = text
    .split(/[\n\r,;\t]+/)
    .map((entry) => entry.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  return {
    rows: entries.slice(0, MAX_NUMBERS).map((entry) => {
      const row = checkVatNumber(entry, assumed);
      const repeated = seen.has(row.number);
      seen.add(row.number);
      return { ...row, repeated };
    }),
    skipped: Math.max(0, entries.length - MAX_NUMBERS),
  };
};
