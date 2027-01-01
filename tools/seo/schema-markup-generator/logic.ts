import type { Check } from "@/components/tool/check-list";

import type { SchemaField, SchemaKind, Values } from "./kinds";

type Json =
  string | number | boolean | Json[] | { [key: string]: Json | undefined };

/** Drops blanks, empty lists and objects that hold nothing but their type. */
export const prune = (value: Json | undefined): Json | undefined => {
  if (value === undefined || value === "") return undefined;
  if (Array.isArray(value)) {
    const kept = value
      .map(prune)
      .filter((entry): entry is Json => entry !== undefined);
    return kept.length ? kept : undefined;
  }
  if (typeof value !== "object") return value;
  const kept = Object.entries(value)
    .map(([key, entry]) => [key, prune(entry)] as const)
    .filter(([, entry]) => entry !== undefined);
  return kept.some(([key]) => !["@type", "@context", "position"].includes(key))
    ? Object.fromEntries(kept)
    : undefined;
};

/** Splits a box into its filled lines. */
export const linesOf = (text = ""): string[] =>
  text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

/** Gives one value for one line and a list for several. */
export const oneOrMany = (text?: string): string | string[] => {
  const lines = linesOf(text);
  return lines.length > 1 ? lines : (lines[0] ?? "");
};

/** Reads a price such as "₹1,250" as 1250 and "49,90 €" as 49.9; undefined when it isn't one. */
export const readPrice = (text = ""): number | undefined => {
  const plain = text.replace(/[₹$€£\s]/g, "");
  // A comma stands before the cents when it comes last, once, and has one or two digits behind it.
  const isComma = /^[\d.]*,\d{1,2}$/.test(plain);
  const value = isComma
    ? plain.replaceAll(".", "").replace(",", ".")
    : /^\d{1,3}(?:\.\d{3}){2,}$/.test(plain)
      ? plain.replaceAll(".", "")
      : plain.replaceAll(",", "");
  return /^\d+(?:\.\d+)?$/.test(value) ? Number(value) : undefined;
};

/** Adds a time zone to a date with a time; a date alone stays as it is. */
export const withZone = (date = "", zone = ""): string =>
  /T\d{2}:\d{2}$/.test(date) ? `${date}:00${zone || "+05:30"}` : date;

/** Writes minutes as a duration, e.g. 90 → "PT1H30M". */
export const asDuration = (minutes = ""): string => {
  const value = Number(minutes);
  if (!minutes.trim() || !Number.isInteger(value) || value <= 0) return "";
  const hours = Math.floor(value / 60);
  const rest = value % 60;
  return `PT${hours ? `${hours}H` : ""}${rest ? `${rest}M` : ""}`;
};

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

/** Finds a day by its first letters. */
const dayIndex = (text: string): number =>
  text.length >= 3
    ? DAYS.findIndex((day) => day.toLowerCase().startsWith(text.toLowerCase()))
    : -1;

export type Hours = { dayOfWeek: string[]; opens: string; closes: string };

/** Reads one line of opening hours such as "Mon-Fri 9:30-18:00"; undefined when it can't be read. */
export const readHours = (line: string): Hours | undefined => {
  const match =
    /^([a-z,&\s]+?(?:\s*[-–]\s*[a-z]+)?)\s*:?\s+(\d{1,2}):(\d{2})\s*(?:[-–]|to)\s*(\d{1,2}):(\d{2})$/i.exec(
      line.trim(),
    );
  if (!match) return undefined;
  const [, days, openHour, openMinute, closeHour, closeMinute] = match;
  const dayOfWeek: string[] = [];
  if (/^(?:daily|every day|all days)$/i.test(days.trim()))
    dayOfWeek.push(...DAYS);
  else
    for (const part of days.split(/\s*[,&]\s*/)) {
      const [from, to = from, ...more] = part
        .trim()
        .split(/\s*[-–]\s*/)
        .map(dayIndex);
      if (from < 0 || to < 0 || more.length) return undefined;
      // A range may run over the weekend, such as Sat-Mon.
      const length = ((to - from + 7) % 7) + 1;
      for (let step = 0; step < length; step += 1)
        dayOfWeek.push(DAYS[(from + step) % 7]);
    }
  if (
    Number(openHour) > 23 ||
    Number(closeHour) > 23 ||
    Number(openMinute) > 59 ||
    Number(closeMinute) > 59
  )
    return undefined;
  return {
    dayOfWeek: [...new Set(dayOfWeek)],
    opens: `${openHour.padStart(2, "0")}:${openMinute}`,
    closes: `${closeHour.padStart(2, "0")}:${closeMinute}`,
  };
};

/** Builds the markup as an object, or undefined while the form is empty. */
export const buildSchema = (
  kind: SchemaKind,
  values: Values,
): Record<string, Json> | undefined => {
  const built = prune(kind.build(values) as Json);
  return built && typeof built === "object" && !Array.isArray(built)
    ? { "@context": "https://schema.org", ...(built as Record<string, Json>) }
    : undefined;
};

/** Writes the script tag for a page. A `<` is written as a code, so that no text can close the tag early. */
export const writeScript = (schema: object): string =>
  `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2).replace(/</g, "\\u003c")}\n</script>`;

/** Says what is wrong with the value of one field; blank when it is fine. */
export const fieldProblem = (field: SchemaField, value = ""): string => {
  const text = value.trim();
  if (!text) return "";
  switch (field.input) {
    case "url":
      return /^https?:\/\/[^\s/]+\S*$/i.test(text)
        ? ""
        : "Use the full address, with https://.";
    case "urls":
      return linesOf(text).every((line) =>
        /^https?:\/\/[^\s/]+\S*$/i.test(line),
      )
        ? ""
        : "Use full addresses with https://, one per line.";
    case "price":
      return readPrice(text) === undefined ? "Use a number such as 1250." : "";
    case "whole":
      return /^\d+$/.test(text) ? "" : "Use a whole number.";
    case "hours":
      return linesOf(text).every((line) => readHours(line))
        ? ""
        : "Write each line like Mon-Fri 09:30-18:00.";
    case "trail":
      // The last step is the page itself, so Google doesn't need its address.
      return linesOf(text).every(
        (line, index, all) =>
          /\|\s*https?:\/\/\S+$/i.test(line) ||
          (index === all.length - 1 && !line.includes("|")),
      )
        ? ""
        : "Write each line like Recipes | https://example.com/recipes.";
    default:
      return "";
  }
};

/** Lists what Google requires and what is missing, then what it recommends. */
export const checkSchema = (kind: SchemaKind, values: Values): Check[] => {
  const checks: Check[] = [];
  /** Says whether a field is filled in. */
  const isFilled = ({ key }: SchemaField) => Boolean(values[key]?.trim());
  const missing = kind.fields.filter(
    (field) => field.need === "required" && !isFilled(field),
  );
  if (missing.length)
    checks.push({
      level: "missing",
      text: `Google requires: ${missing.map(({ label }) => label.toLowerCase()).join(", ")}.`,
    });
  const wrong = kind.fields.filter((field) =>
    fieldProblem(field, values[field.key]),
  );
  if (wrong.length)
    checks.push({
      level: "missing",
      text: `Please correct: ${wrong.map(({ label }) => label.toLowerCase()).join(", ")}.`,
    });
  checks.push(...(kind.check?.(values) ?? []));
  if (!checks.some(({ level }) => level === "missing"))
    checks.unshift({
      level: "good",
      text: kind.fields.some(({ need }) => need === "required")
        ? "Everything that Google requires is there."
        : "Google requires no particular field for this type.",
    });
  const open = kind.fields.filter(
    (field) => field.need === "recommended" && !isFilled(field),
  );
  if (open.length)
    checks.push({
      level: "advice",
      text: `Google also recommends: ${open.map(({ label }) => label.toLowerCase()).join(", ")}.`,
    });
  return checks;
};
