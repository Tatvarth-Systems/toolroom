import { parse, stringify, TomlDate, TomlError } from "smol-toml";

import {
  ExactNumber,
  parseExactJson,
  repeatedNote,
  writeExact,
} from "@/tools/data/_table/exact-json";
import type { JsonIndent } from "@/tools/data/_table/format";
import { isRealDate } from "@/tools/data/_table/table";
import { failureAt, type CodeResult } from "@/tools/developer/_kit/code-result";

/** The converted text, with sentences about anything that couldn't be carried over. */
export type Converted = { output: string; notes: string[] };

/** Names a place in the data, e.g. `servers[0].name`. */
const pathText = (path: readonly (string | number)[]): string =>
  path.reduce<string>(
    (text, part) =>
      typeof part === "number"
        ? `${text}[${part}]`
        : text
          ? `${text}.${part}`
          : part,
    "",
  );

/** Copies data, passing every plain value and its path through a function. */
const mapValues = (
  value: unknown,
  change: (value: unknown, path: (string | number)[]) => unknown,
  path: (string | number)[] = [],
): unknown => {
  if (Array.isArray(value))
    return value.map((item, index) =>
      mapValues(item, change, [...path, index]),
    );
  if (
    value &&
    typeof value === "object" &&
    !(value instanceof Date) &&
    !(value instanceof ExactNumber)
  )
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        mapValues(item, change, [...path, key]),
      ]),
    );
  return change(value, path);
};

const QUOTED =
  /"""[^]*?"""|'''[^]*?'''|"[^"\\\n]*(?:\\.[^"\\\n]*)*"|'[^'\n]*'|#.*/g;
const DATE_VALUE =
  /(?<=[=[,]\s*)(\d{4})-(\d{2})-(\d{2})(?![^\n,\]}]*=)([^\n,\]}]*)/g;

/** Finds the first date that isn't in the calendar, which the library would move to the next month. */
const findBadDate = (text: string) => {
  // Blank out strings and comments, keeping every position.
  const bare = text.replace(QUOTED, (part) => part.replace(/[^\n]/g, " "));
  for (const match of bare.matchAll(DATE_VALUE))
    if (!isRealDate(+match[1], +match[2], +match[3]))
      return { at: match.index, date: match[0].slice(0, 10) };
  return null;
};

/** Converts TOML to JSON. Dates become text and very large whole numbers keep every digit. */
export const tomlToJson = (
  text: string,
  indent: JsonIndent,
): CodeResult<Converted> => {
  try {
    const special: string[] = [];
    let cut = false;
    const value = mapValues(
      parse(text, { integersAsBigInt: "asNeeded" }),
      (item, path) => {
        if (item instanceof TomlDate) {
          const date = item.toISOString().replace(".000", "");
          cut ||= /\.\d{3}/.test(date);
          return date;
        }
        if (typeof item === "bigint") return new ExactNumber(String(item));
        if (typeof item === "number" && !Number.isFinite(item)) {
          special.push(pathText(path));
          return null;
        }
        return item;
      },
    );
    const bad = findBadDate(text);
    if (bad)
      return failureAt(
        text,
        bad.at,
        `${bad.date} isn't a date in the calendar`,
      );
    return {
      ok: true,
      value: {
        output: writeExact(
          value,
          indent === "none"
            ? undefined
            : indent === "tab"
              ? "\t"
              : Number(indent),
        ),
        notes: [
          ...(special.length
            ? [
                `JSON has no infinity or "not a number", so this became null: ${special.join(", ")}.`,
              ]
            : []),
          ...(cut && /:\d{2}\.\d{4,}/.test(text)
            ? [
                "Times keep three decimals of a second, so longer ones were cut.",
              ]
            : []),
        ],
      },
    };
  } catch (error) {
    if (!(error instanceof TomlError)) throw error;
    const message = error.message
      .split("\n")[0]
      .replace(/^Invalid TOML document: /, "");
    return {
      ok: false,
      error: {
        message: message.charAt(0).toUpperCase() + message.slice(1),
        line: error.line,
        column: error.column,
      },
    };
  }
};

/** Tells whether a whole number fits in the 64 bits that TOML asks programs to support. */
const fitsInteger = (text: string): boolean => {
  const number = BigInt(text);
  return (
    number >= -(BigInt(2) ** BigInt(63)) && number < BigInt(2) ** BigInt(63)
  );
};

/** Converts a JSON object to TOML. Keys with null are left out, because TOML has no null. */
export const jsonToToml = (text: string): CodeResult<Converted> => {
  const parsed = parseExactJson(text);
  if (!parsed.ok) return parsed;
  const { value } = parsed;
  if (!value || typeof value !== "object" || Array.isArray(value))
    return {
      ok: false,
      error: {
        message:
          "TOML needs names at the top level, so the JSON must be an object in curly brackets",
      },
    };
  const dropped: string[] = [];
  const inLists: string[] = [];
  mapValues(value, (item, path) => {
    if (item === null)
      (typeof path.at(-1) === "number" ? inLists : dropped).push(
        pathText(path),
      );
  });
  if (inLists.length)
    return {
      ok: false,
      error: {
        message: `TOML has no null, and leaving one out of a list would move the other items. Remove or replace ${inLists[0]}`,
      },
    };
  // The library writes strings in double quotes, so exact numbers go through it as marked strings.
  const long: string[] = [];
  const marked = mapValues(value, (item, path) => {
    if (!(item instanceof ExactNumber)) return item;
    if (/^-?\d+$/.test(item.text) && !fitsInteger(item.text))
      long.push(pathText(path));
    return `\u0000${item.text}`;
  });
  return {
    ok: true,
    value: {
      output: stringify(marked as Record<string, unknown>).replace(
        /"\\u0000([-+.\deE]+)"/g,
        "$1",
      ),
      notes: [
        ...(dropped.length
          ? [`TOML has no null, so this was left out: ${dropped.join(", ")}.`]
          : []),
        ...(long.length
          ? [
              `TOML promises room for 64-bit whole numbers only, so many programs refuse the one in ${long[0]}. Put it in quotes if it is an ID.`,
            ]
          : []),
        ...repeatedNote(parsed.repeated),
      ],
    },
  };
};
