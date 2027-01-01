import {
  getCountries,
  getCountryCallingCode,
  isSupportedCountry,
  parsePhoneNumberFromString,
  type CountryCode,
  type PhoneNumber,
} from "libphonenumber-js/max";

import type { Table } from "../_table/table";

export type { CountryCode };

export type PhoneFormat = "e164" | "international" | "national" | "digits";

/** What came of a cell: usable, usable after a repair, right length but in no known range, unusable, or blank. */
export type PhoneStatus = "ok" | "repaired" | "unlikely" | "invalid" | "empty";

export type PhoneResult = {
  status: PhoneStatus;
  /** What was repaired or what is wrong, for the check column. */
  note: string;
  phone?: PhoneNumber;
};

const names = new Intl.DisplayNames(["en"], { type: "region" });

/** Names a country in English. */
export const countryName = (code: string): string => names.of(code) ?? code;

/** Lists every country with its calling code, by name. */
export const listCountries = (): { value: CountryCode; label: string }[] =>
  getCountries()
    .map((value) => ({
      value,
      label: `${countryName(value)} (+${getCountryCallingCode(value)})`,
    }))
    .sort((a, b) => a.label.localeCompare(b.label, "en"));

/** Names people write that differ from the official English ones. */
const ALIASES: Readonly<Record<string, CountryCode>> = {
  usa: "US",
  "u.s.": "US",
  "u.s.a.": "US",
  america: "US",
  uk: "GB",
  "u.k.": "GB",
  britain: "GB",
  "great britain": "GB",
  england: "GB",
  scotland: "GB",
  wales: "GB",
  uae: "AE",
  "u.a.e.": "AE",
  korea: "KR",
  czechia: "CZ",
  "czech republic": "CZ",
  holland: "NL",
  "hong kong": "HK",
  turkey: "TR",
  türkiye: "TR",
  bharat: "IN",
};

let byName: Map<string, CountryCode> | undefined;

/** Reads a country cell: a name, a common short form or a two-letter code. */
export const readCountry = (cell: string): CountryCode | undefined => {
  const text = cell.trim();
  const code = text.toUpperCase();
  byName ??= new Map(
    getCountries().map((value) => [countryName(value).toLowerCase(), value]),
  );
  return (
    ALIASES[text.toLowerCase()] ??
    (code.length === 2 && isSupportedCountry(code)
      ? code
      : byName.get(text.toLowerCase()))
  );
};

/** Excel writes long numbers as 9.87654E+11 and loses the last digits for good. */
const SCIENTIFIC = /^\d(?:[.,]\d+)?e\+?\d+$/i;

/** Splits a cell into phone numbers, keeping a slash after an area code (0664/1234567) inside its number. */
const splitNumbers = (text: string, country: CountryCode): string[] => {
  const halves = text.split("/");
  if (halves.length === 2) {
    const whole = halves.join(" ");
    const valid = (part: string) =>
      parsePhoneNumberFromString(part, country)?.isValid() ?? false;
    const areaCode = /^\s*(?:\+|\(?0)[\d\s()]*$/.test(halves[0]);
    if (
      areaCode && halves[0].replace(/\D/g, "").length < 6
        ? true
        : valid(whole) && !halves.every(valid)
    )
      return [whole];
  }
  return text
    .split(/\s*(?:[/;|,\n]|\bor\b)\s*/i)
    .filter((part) => part.replace(/\D/g, "").length >= 6);
};

/** Reads one cell as a phone number, guessing the country only where the number doesn't say it. */
export const readPhone = (cell: string, country: CountryCode): PhoneResult => {
  // An apostrophe is how people force text in Excel, and ".0" is what number columns turn into.
  const text = cell
    .replace(/[\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, "")
    .trim()
    .replace(/^'/, "")
    .replace(/^(\d+)\.0$/, "$1");
  if (!text) return { status: "empty", note: "Blank" };
  if (SCIENTIFIC.test(text))
    return { status: "invalid", note: "Shortened by Excel, digits are lost" };
  const [first, ...others] = splitNumbers(text, country);
  if (!first) {
    const digits = text.replace(/\D/g, "").length;
    return {
      status: "invalid",
      note: !digits
        ? "Not a phone number"
        : /[a-z]{3}/i.test(text)
          ? "Has letters, type the digits"
          : "Too short",
    };
  }
  const more = others.length > 0 ? "More than one number, first one used" : "";

  const direct = parsePhoneNumberFromString(first, country);
  if (direct?.isValid())
    return { status: "ok", note: more || "OK", phone: direct };

  // Lists often lose the plus sign, or dial out with 00 or 011 in countries that don't use it.
  const digits = first.replace(/\D/g, "").replace(/^(?:00|011)/, "");
  const restored =
    first.startsWith("+") || digits.startsWith("0")
      ? undefined
      : parsePhoneNumberFromString(`+${digits}`);
  if (restored?.isValid())
    return {
      status: "repaired",
      note: more || "Missing + added",
      phone: restored,
    };
  if (direct?.isPossible())
    return {
      status: "unlikely",
      note: "Right length, but no such number range",
      phone: direct,
    };
  const count = direct?.nationalNumber.length ?? digits.length;
  return {
    status: "invalid",
    note: `${countryName(direct?.country ?? country)}: no numbers with ${count} digits`,
  };
};

/** Writes a number in the chosen format. */
export const writePhone = (phone: PhoneNumber, format: PhoneFormat): string => {
  if (format === "international") return phone.formatInternational();
  if (format === "national") return phone.formatNational();
  // Extensions have no place in E.164, so they are left out there.
  return format === "digits" ? phone.number.slice(1) : phone.number;
};

const TYPES: Readonly<Record<string, string>> = {
  MOBILE: "Mobile",
  FIXED_LINE: "Landline",
  FIXED_LINE_OR_MOBILE: "Landline or mobile",
  TOLL_FREE: "Toll-free",
  PREMIUM_RATE: "Premium rate",
  SHARED_COST: "Shared cost",
  VOIP: "Internet phone",
  PERSONAL_NUMBER: "Personal number",
  PAGER: "Pager",
  UAN: "Company number",
  VOICEMAIL: "Voicemail",
};

/** Names the kind of line a number belongs to, blank when it can't be told. */
export const phoneType = (phone: PhoneNumber | undefined): string =>
  TYPES[phone?.getType() ?? ""] ?? "";

/** Tells whether a cell could be a phone number, going by its digits only. */
const looksLikePhone = (cell: string): boolean => {
  const digits = cell.replace(/\D/g, "").length;
  return (
    digits >= 7 &&
    digits <= 15 &&
    /^[\s\d+()./'-]+(?:x\d+)?$/i.test(cell.trim())
  );
};

/** Tells whether the first row holds names of columns and not a contact. */
export const guessHeader = (rows: readonly (readonly string[])[]): boolean =>
  !(rows[0] ?? []).some(looksLikePhone);

/** Finds the column with phone numbers, by its name first and then by what is in it. */
export const guessPhoneColumn = (table: Table): number => {
  const named = table.headers.findIndex((header) =>
    /phone|mobile|\bcell\b|\btel\b|telephone|whatsapp/i.test(header),
  );
  if (named >= 0) return named;
  const counts = table.headers.map(
    (_, index) =>
      table.rows.slice(0, 200).filter((row) => looksLikePhone(row[index] ?? ""))
        .length,
  );
  return Math.max(0, counts.indexOf(Math.max(...counts)));
};

/** Finds a column that names countries; -1 when there is none. */
export const guessCountryColumn = (table: Table): number =>
  table.headers.findIndex((header) =>
    /^(?:country|country ?name|country ?code|nation)$/i.test(header.trim()),
  );

export type FormatOptions = {
  column: number;
  /** Column that names the country of each row, -1 for none. */
  countryColumn: number;
  country: CountryCode;
  format: PhoneFormat;
  /** Writes over the column, or keeps it and adds the result beside it. */
  replace: boolean;
  /** Adds columns with the country, the kind of line and the check. */
  details: boolean;
  dropInvalid: boolean;
  dropRepeats: boolean;
};

export type FormatSummary = Record<PhoneStatus, number> & {
  /** Rows whose number appeared further up. */
  repeats: number;
};

export type FormattedTable = { table: Table; summary: FormatSummary };

/** Formats the phone column of a table and reports what was found. */
export const formatTable = (
  { headers, rows }: Table,
  options: FormatOptions,
): FormattedTable => {
  const { column, countryColumn, country, format, replace, details } = options;
  const summary: FormatSummary = {
    ok: 0,
    repaired: 0,
    unlikely: 0,
    invalid: 0,
    empty: 0,
    repeats: 0,
  };
  const seen = new Set<string>();
  const written: string[][] = [];
  for (const row of rows) {
    const home =
      (countryColumn >= 0 && readCountry(row[countryColumn] ?? "")) || country;
    const { status, note, phone } = readPhone(row[column] ?? "", home);
    summary[status] += 1;
    const key = phone && `${phone.number}x${phone.ext ?? ""}`;
    const repeated = key !== undefined && seen.has(key);
    if (repeated) summary.repeats += 1;
    if (key) seen.add(key);
    if (options.dropRepeats && repeated) continue;
    if (options.dropInvalid && (status === "invalid" || status === "empty"))
      continue;
    const usable = phone && status !== "invalid";
    // What can't be read stays as it was, so nothing is lost.
    const text = usable ? writePhone(phone, format) : (row[column] ?? "");
    const next = [...row];
    next.splice(
      replace ? column : column + 1,
      replace ? 1 : 0,
      text,
      ...(details
        ? [
            usable && phone.country ? countryName(phone.country) : "",
            usable ? phoneType(phone) : "",
            repeated ? `Repeated. ${note}` : note,
          ]
        : []),
    );
    written.push(next);
  }
  const heads = [...headers];
  heads.splice(
    replace ? column : column + 1,
    replace ? 1 : 0,
    replace ? headers[column] : `${headers[column]} formatted`,
    ...(details ? ["Phone country", "Phone type", "Phone check"] : []),
  );
  return { table: { headers: heads, rows: written }, summary };
};
