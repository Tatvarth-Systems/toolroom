import { gstinCheckDigit } from "@/lib/gstin";

import {
  COMPANY_SUFFIX,
  COUNTRY,
  EMAIL_DOMAINS,
  FIRST_NAMES,
  JOBS,
  LAST_NAMES,
  LOREM,
  PLACES,
  STREETS,
  TEST_NETWORKS,
  US_AREA_CODES,
  type Locale,
  type Place,
} from "./data";

export type { Locale } from "./data";

export type FieldType =
  | "first-name"
  | "last-name"
  | "full-name"
  | "email"
  | "phone"
  | "street"
  | "city"
  | "region"
  | "postcode"
  | "country"
  | "company"
  | "job"
  | "integer"
  | "decimal"
  | "date"
  | "datetime"
  | "boolean"
  | "pick"
  | "sequence"
  | "pattern"
  | "uuid"
  | "words"
  | "sentence"
  | "ipv4"
  | "url"
  | "pan"
  | "gstin"
  | "upi";

export type Field = {
  id: number;
  name: string;
  type: FieldType;
  /** Share of rows left empty, 0–100. */
  blank: number;
  min?: number;
  max?: number;
  decimals?: number;
  /** ISO dates for date ranges. */
  from?: string;
  to?: string;
  /** Comma-separated choices for "pick". */
  values?: string;
  /** Prefix for "sequence", or the pattern for "pattern". */
  text?: string;
};

export type Cell = string | number | boolean | null;

export const FIELD_TYPES: { value: FieldType; label: string; group: string }[] =
  [
    { value: "full-name", label: "Full name", group: "Person" },
    { value: "first-name", label: "First name", group: "Person" },
    { value: "last-name", label: "Last name", group: "Person" },
    { value: "email", label: "Email", group: "Person" },
    { value: "phone", label: "Phone", group: "Person" },
    { value: "job", label: "Job title", group: "Person" },
    { value: "company", label: "Company", group: "Person" },
    { value: "street", label: "Street address", group: "Address" },
    { value: "city", label: "City", group: "Address" },
    { value: "region", label: "State / region", group: "Address" },
    { value: "postcode", label: "PIN / ZIP / postcode", group: "Address" },
    { value: "country", label: "Country", group: "Address" },
    { value: "integer", label: "Whole number", group: "Numbers and dates" },
    { value: "decimal", label: "Decimal / amount", group: "Numbers and dates" },
    { value: "date", label: "Date", group: "Numbers and dates" },
    { value: "datetime", label: "Date and time", group: "Numbers and dates" },
    { value: "boolean", label: "True / false", group: "Numbers and dates" },
    { value: "sequence", label: "Sequence (ID-1001)", group: "IDs and text" },
    { value: "uuid", label: "UUID", group: "IDs and text" },
    { value: "pick", label: "Pick from list", group: "IDs and text" },
    { value: "pattern", label: "Pattern", group: "IDs and text" },
    { value: "words", label: "Words", group: "IDs and text" },
    { value: "sentence", label: "Sentence", group: "IDs and text" },
    { value: "ipv4", label: "IP address", group: "IDs and text" },
    { value: "url", label: "URL", group: "IDs and text" },
    { value: "pan", label: "PAN (India)", group: "India" },
    { value: "gstin", label: "GSTIN (India)", group: "India" },
    { value: "upi", label: "UPI ID (India)", group: "India" },
  ];

export const MAX_ROWS = 50_000;

/** Default options for a newly added field of a type. */
export const fieldDefaults = (type: FieldType): Partial<Field> => {
  switch (type) {
    case "integer":
      return { min: 1, max: 100 };
    case "decimal":
      return { min: 100, max: 10_000, decimals: 2 };
    case "date":
    case "datetime":
      return { from: "2025-01-01", to: "2026-12-31" };
    case "pick":
      return { values: "Pending, Paid, Shipped, Delivered" };
    case "sequence":
      return { text: "ID-", min: 1001 };
    case "pattern":
      return { text: "SKU-###-??" };
    default:
      return {};
  }
};

/** A small, fast seeded generator (mulberry32), so the same seed always gives the same data. */
export const seededRandom = (seed: number) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const ALNUM = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/** Lower-cases a name and keeps only letters, for emails and UPI handles. */
const handle = (text: string) => text.toLowerCase().replace(/[^a-z]/g, "");

/** The fourth letter of a PAN: C for a company, F for an LLP, P for the owner of a sole proprietorship. */
const holderOf = (company: string) =>
  / LLP$/.test(company) ? "F" : / (?:Ltd|Inc)$/.test(company) ? "C" : "P";

/** Reads an ISO date as a day count, falling back when it's invalid. */
const dayNumber = (iso: string | undefined, fallback: string) => {
  const time = Date.parse(`${iso || fallback}T00:00:00Z`);
  return Math.floor(
    (Number.isNaN(time) ? Date.parse(`${fallback}T00:00:00Z`) : time) /
      86_400_000,
  );
};

/** Generates rows of test data for the given fields; the first row holds the field names. */
export const generateRows = (
  fields: readonly Field[],
  options: { rows: number; locale: Locale; seed: number },
): Cell[][] => {
  const random = seededRandom(options.seed);
  const count = Math.max(0, Math.min(MAX_ROWS, Math.floor(options.rows)));
  const { locale } = options;
  /** Picks one item from a list. */
  const pick = <T>(items: readonly T[]): T =>
    items[Math.floor(random() * items.length)];
  /** A whole number between two bounds, both included. */
  const between = (low: number, high: number) => {
    const [a, b] = low <= high ? [low, high] : [high, low];
    return Math.floor(a + random() * (b - a + 1));
  };
  /** A string of random characters from a set. */
  const chars = (set: string, length: number) =>
    Array.from({ length }, () => set[Math.floor(random() * set.length)]).join(
      "",
    );
  /** A string of random digits. */
  const digits = (length: number) => chars("0123456789", length);

  const output: Cell[][] = [fields.map((field) => field.name)];
  for (let index = 0; index < count; index += 1) {
    // One person, one place and one PAN per row, so names, emails, cities, PIN codes and GSTINs agree.
    let person: { first: string; last: string } | undefined;
    let place: Place | undefined;
    let pan: string | undefined;
    let firm: string | undefined;
    /** The row's person, made on first use. */
    const who = () =>
      (person ??= {
        first: pick(FIRST_NAMES[locale]),
        last: pick(LAST_NAMES[locale]),
      });
    /** The row's place, made on first use. */
    const where = () => (place ??= pick(PLACES[locale]));
    /** The row's company, made on first use. */
    const company = () =>
      (firm ??= `${who().last} ${pick(COMPANY_SUFFIX[locale])}`);
    /** The row's PAN: three letters, the kind of holder, the initial, four digits and a letter. */
    const panOf = () =>
      (pan ??= `${chars(LETTERS, 3)}${hasCompany ? holderOf(company()) : "P"}${who().last[0].toUpperCase()}${String(between(1, 9999)).padStart(4, "0")}${chars(LETTERS, 1)}`);
    const hasCompany = fields.some(
      (field) => field.type === "company" || field.type === "gstin",
    );

    output.push(
      fields.map((field): Cell => {
        if (field.blank > 0 && random() * 100 < field.blank) return null;
        switch (field.type) {
          case "first-name":
            return who().first;
          case "last-name":
            return who().last;
          case "full-name":
            return `${who().first} ${who().last}`;
          case "email":
            return `${handle(who().first)}.${handle(who().last)}${random() < 0.4 ? between(1, 99) : ""}@${pick(EMAIL_DOMAINS)}`;
          case "phone":
            if (locale === "us")
              return `(${pick(US_AREA_CODES)}) 555-01${digits(2)}`;
            if (locale === "uk") return `07700 900${digits(3)}`;
            return `+91 ${between(6, 9)}${digits(4)} ${digits(5)}`;
          case "street": {
            const { names, kinds } = STREETS[locale];
            if (locale === "in")
              return `${between(1, 250)}, ${pick(names)} ${pick(kinds)}`;
            return `${between(1, locale === "us" ? 9999 : 250)} ${pick(names)} ${pick(kinds)}`;
          }
          case "city":
            return where().city;
          case "region":
            return where().region;
          case "postcode": {
            const { postcode, codes } = where();
            if (locale === "in")
              return `${postcode}${String(pick(codes)).padStart(3, "0")}`;
            if (locale === "us") return `${postcode}${digits(2)}`;
            return `${postcode}${pick(codes)} ${between(1, 9)}${chars("ABDEFGHJLNPQRSTUWXYZ", 2)}`;
          }
          case "country":
            return COUNTRY[locale];
          case "company":
            return company();
          case "job":
            return pick(JOBS);
          case "integer":
            return between(field.min ?? 1, field.max ?? 100);
          case "decimal": {
            const low = field.min ?? 0;
            const high = field.max ?? 1000;
            const places = Math.max(0, Math.min(6, field.decimals ?? 2));
            return Number((low + random() * (high - low)).toFixed(places));
          }
          case "date":
          case "datetime": {
            const start = dayNumber(field.from, "2025-01-01");
            const end = dayNumber(field.to, "2026-12-31");
            const day = between(start, end);
            const date = new Date(day * 86_400_000);
            if (field.type === "date") return date.toISOString().slice(0, 10);
            date.setUTCSeconds(between(0, 86_399));
            return date.toISOString().slice(0, 19);
          }
          case "boolean":
            return random() < 0.5;
          case "pick": {
            const choices = (field.values ?? "")
              .split(",")
              .map((value) => value.trim())
              .filter(Boolean);
            return choices.length ? pick(choices) : null;
          }
          case "sequence":
            return `${field.text ?? ""}${(field.min ?? 1) + index}`;
          case "pattern":
            return (field.text ?? "").replace(
              /\\(.)|([#?*])/g,
              (_, escaped: string | undefined, token: string | undefined) => {
                if (escaped) return escaped;
                if (token === "#") return digits(1);
                if (token === "?") return chars(LETTERS, 1);
                return chars(ALNUM, 1);
              },
            );
          case "uuid": {
            const hex = chars("0123456789abcdef", 32).split("");
            hex[12] = "4";
            hex[16] = "89ab"[Math.floor(random() * 4)];
            const text = hex.join("");
            return `${text.slice(0, 8)}-${text.slice(8, 12)}-${text.slice(12, 16)}-${text.slice(16, 20)}-${text.slice(20)}`;
          }
          case "words":
            return Array.from({ length: between(2, 5) }, () =>
              pick(LOREM),
            ).join(" ");
          case "sentence": {
            const text = Array.from({ length: between(6, 14) }, () =>
              pick(LOREM),
            ).join(" ");
            return `${text[0].toUpperCase()}${text.slice(1)}.`;
          }
          case "ipv4":
            return `${pick(TEST_NETWORKS)}.${between(1, 254)}`;
          case "url":
            return `https://${pick(EMAIL_DOMAINS)}/${pick(LOREM)}/${between(1, 9999)}`;
          case "pan":
            return panOf();
          case "gstin": {
            const state =
              locale === "in" ? (where().gst ?? "27") : pick(PLACES.in).gst!;
            const first14 = `${state}${panOf()}${between(1, 9)}Z`;
            return `${first14}${gstinCheckDigit(first14)}`;
          }
          case "upi":
            return `${handle(who().first)}.${handle(who().last)}${between(1, 99)}@testbank`;
        }
      }),
    );
  }
  return output;
};

/** Turns generated cells into CSV-ready text. */
export const toTextRows = (rows: readonly Cell[][]): string[][] =>
  rows.map((row) => row.map((cell) => (cell === null ? "" : String(cell))));

/** Writes generated rows as JSON objects, keeping numbers and booleans typed and blanks as null. */
export const toJsonRecords = (
  rows: readonly Cell[][],
): Record<string, Cell>[] => {
  const [headers, ...body] = rows;
  return body.map((row) => {
    const record: Record<string, Cell> = {};
    headers.forEach((header, index) =>
      Object.defineProperty(record, String(header), {
        value: row[index],
        enumerable: true,
        writable: true,
        configurable: true,
      }),
    );
    return record;
  });
};

/** Field lists for common test datasets, per locale. */
export const presetFields = (
  preset: Preset,
  locale: Locale,
): Omit<Field, "id">[] => {
  const payment =
    locale === "in"
      ? "UPI, Card, Cash on delivery, Net banking"
      : locale === "us"
        ? "Card, PayPal, Apple Pay, Bank transfer"
        : "Card, PayPal, Bank transfer";
  const money =
    locale === "in" ? { min: 199, max: 25_000 } : { min: 5, max: 500 };
  const salary =
    locale === "in"
      ? { min: 300_000, max: 2_500_000 }
      : locale === "us"
        ? { min: 40_000, max: 180_000 }
        : { min: 25_000, max: 110_000 };
  const postcode =
    locale === "in" ? "pin_code" : locale === "us" ? "zip" : "postcode";
  const region = locale === "uk" ? "country" : "state";
  switch (preset) {
    case "customers":
      return [
        {
          name: "customer_id",
          type: "sequence",
          blank: 0,
          text: "CUST-",
          min: 1001,
        },
        { name: "name", type: "full-name", blank: 0 },
        { name: "email", type: "email", blank: 0 },
        { name: "phone", type: "phone", blank: 5 },
        { name: "address", type: "street", blank: 0 },
        { name: "city", type: "city", blank: 0 },
        { name: region, type: "region", blank: 0 },
        { name: postcode, type: "postcode", blank: 0 },
        {
          name: "joined_on",
          type: "date",
          blank: 0,
          from: "2023-01-01",
          to: "2026-12-31",
        },
        { name: "is_active", type: "boolean", blank: 0 },
      ];
    case "orders":
      return [
        {
          name: "order_id",
          type: "sequence",
          blank: 0,
          text: "ORD-",
          min: 1001,
        },
        {
          name: "order_date",
          type: "datetime",
          blank: 0,
          from: "2026-01-01",
          to: "2026-12-31",
        },
        { name: "customer", type: "full-name", blank: 0 },
        { name: "city", type: "city", blank: 0 },
        {
          name: "product",
          type: "pick",
          blank: 0,
          values:
            "Notebook, Backpack, Earphones, Power bank, Water bottle, Desk lamp",
        },
        { name: "quantity", type: "integer", blank: 0, min: 1, max: 5 },
        { name: "amount", type: "decimal", blank: 0, decimals: 2, ...money },
        { name: "payment_method", type: "pick", blank: 0, values: payment },
        {
          name: "status",
          type: "pick",
          blank: 0,
          values: "Pending, Paid, Shipped, Delivered, Cancelled",
        },
      ];
    case "employees":
      return [
        { name: "employee_id", type: "pattern", blank: 0, text: "EMP-####" },
        { name: "first_name", type: "first-name", blank: 0 },
        { name: "last_name", type: "last-name", blank: 0 },
        { name: "work_email", type: "email", blank: 0 },
        { name: "job_title", type: "job", blank: 0 },
        {
          name: "department",
          type: "pick",
          blank: 0,
          values:
            "Sales, Finance, Engineering, HR, Operations, Marketing, Support",
        },
        {
          name: "date_of_joining",
          type: "date",
          blank: 0,
          from: "2015-01-01",
          to: "2026-12-31",
        },
        { name: "annual_salary", type: "integer", blank: 0, ...salary },
        { name: "city", type: "city", blank: 0 },
      ];
    case "gst-invoices":
      return [
        {
          name: "invoice_no",
          type: "sequence",
          blank: 0,
          text: "INV/26-27/",
          min: 1,
        },
        {
          name: "invoice_date",
          type: "date",
          blank: 0,
          from: "2026-04-01",
          to: "2027-03-31",
        },
        { name: "buyer", type: "company", blank: 0 },
        { name: "buyer_gstin", type: "gstin", blank: 0 },
        { name: "place_of_supply", type: "region", blank: 0 },
        {
          name: "taxable_value",
          type: "decimal",
          blank: 0,
          min: 1000,
          max: 500_000,
          decimals: 2,
        },
        { name: "gst_rate", type: "pick", blank: 0, values: "5, 18, 40" },
        { name: "hsn_code", type: "pattern", blank: 0, text: "####" },
      ];
  }
};

export type Preset = "customers" | "orders" | "employees" | "gst-invoices";
