import { amountInWords } from "@/lib/amount-in-words";
import { parseDay } from "@/lib/dates";
import { formatRupees, parseAmount } from "@/lib/money";
import { parseCsv } from "@/tools/data/_table/csv";
import { parseDateLoose } from "@/tools/data/_table/dates";

import { longDay } from "./letter";

/** People or things to write to: one row for each. */
export type MergeList = { columns: string[]; rows: string[][] };

/** Finds {{Name}} and «Name», both also with a format as in {{Amount|words}}. */
const FIELD =
  /\{\{\s*([^{}|]+?)\s*(?:\|\s*([a-z]+)\s*)?\}\}|«\s*([^«»|]+?)\s*(?:\|\s*([a-z]+)\s*)?»/gi;

/** Makes names equal that differ only in capitals, spaces and signs: "First Name" and "first_name". */
export const keyOf = (name: string): string =>
  name
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "");

/** Reads the amount in a cell, with or without a currency sign. */
const amountIn = (value: string): number | undefined =>
  value.trim() ? parseAmount(value) : undefined;

/** Formats that can follow a field name after a bar. */
export const FORMATS: Readonly<Record<string, (value: string) => string>> = {
  upper: (value) => value.toUpperCase(),
  rupees: (value) => {
    const amount = amountIn(value);
    return amount === undefined ? value : formatRupees(amount);
  },
  words: (value) => {
    const amount = amountIn(value);
    return (amount !== undefined && amountInWords(amount, "INR")) || value;
  },
  date: (value) => {
    const day = parseDay(parseDateLoose(value)?.slice(0, 10) ?? "");
    return day === undefined ? value : longDay(day);
  },
};

/** One field in a text, with its place. */
export type FoundField = {
  start: number;
  end: number;
  name: string;
  format: string;
};

/** Finds all fields in a text. */
export const findFields = (text: string): FoundField[] =>
  [...text.matchAll(FIELD)].map((match) => ({
    start: match.index,
    end: match.index + match[0].length,
    name: match[1] ?? match[3],
    format: (match[2] ?? match[4] ?? "").toLowerCase(),
  }));

/** Gives the value for a field name; undefined when the list has no such column. */
export type Lookup = (name: string) => string | undefined;

/** Makes a lookup for one row of a list. */
export const lookupIn = (
  { columns }: Pick<MergeList, "columns">,
  row: readonly string[],
  extra: Readonly<Record<string, string>> = {},
): Lookup => {
  const values = new Map(
    Object.entries(extra).map(([name, value]) => [keyOf(name), value]),
  );
  // The first of two columns with the same name counts, and the list beats the extras.
  for (let index = columns.length - 1; index >= 0; index -= 1)
    values.set(keyOf(columns[index]), row[index] ?? "");
  return (name) => values.get(keyOf(name));
};

/** Gives the text that replaces a field; undefined when there is no such column. */
export const valueOf = (
  { name, format }: Pick<FoundField, "name" | "format">,
  lookup: Lookup,
): string | undefined => {
  const value = lookup(name);
  return value === undefined ? undefined : (FORMATS[format]?.(value) ?? value);
};

/** Fills the fields of a text. Unknown ones stay as they are, so that nobody overlooks them. */
export const fillText = (text: string, lookup: Lookup): string => {
  let result = "";
  let at = 0;
  for (const field of findFields(text)) {
    result += text.slice(at, field.start);
    result += valueOf(field, lookup) ?? text.slice(field.start, field.end);
    at = field.end;
  }
  return result + text.slice(at);
};

/** Writes days from Excel (2027-01-04) the way people in India do (04/01/2027). */
const readableDay = (value: string): string =>
  value.replace(/^(\d{4})-(\d\d)-(\d\d)$/, "$3/$2/$1");

/** Turns rows into a list. The first row holds the names of the columns, unless it is a plain list of names. */
export const toList = (rows: readonly (readonly string[])[]): MergeList => {
  const filled = rows
    .map((row) => row.map((cell) => readableDay(cell.trim())))
    .filter((row) => row.some(Boolean));
  if (!filled.length) return { columns: [], rows: [] };
  const width = Math.max(...filled.map((row) => row.length));
  if (width === 1 && !/name|नाम/i.test(filled[0][0]))
    return { columns: ["Name"], rows: filled };
  const [head, ...rest] = filled;
  return {
    columns: Array.from(
      { length: width },
      (_, index) => head[index] || `Column ${index + 1}`,
    ),
    rows: rest,
  };
};

/** Reads a list that was pasted from Excel or typed. */
export const readList = (text: string): MergeList => {
  // Names such as "Rao, Asha" on their own lines aren't columns.
  const lines = text.split(/\r\n?|\n/).filter((line) => line.trim());
  const isPlain =
    !text.includes("\t") && !/^.*name.*[,;]|[,;].*name/i.test(lines[0] ?? "");
  return toList(isPlain ? lines.map((line) => [line]) : parseCsv(text).rows);
};

/** Compares the fields of a template with a list. */
export const checkFields = (
  names: readonly string[],
  list: MergeList,
  extra: Readonly<Record<string, string>> = {},
): { missing: string[]; empty: { name: string; rows: number[] }[] } => {
  const different = [
    ...new Map(names.map((name) => [keyOf(name), name])).values(),
  ];
  const lookups = list.rows.map((row) => lookupIn(list, row, extra));
  const known = lookupIn(list, [], extra);
  const missing = different.filter((name) => known(name) === undefined);
  return {
    missing,
    empty: different
      .filter((name) => !missing.includes(name))
      .map((name) => ({
        name,
        rows: lookups.flatMap((lookup, index) =>
          lookup(name)?.trim() ? [] : [index + 1],
        ),
      }))
      .filter(({ rows }) => rows.length > 0),
  };
};
