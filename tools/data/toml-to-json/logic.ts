import { parse, stringify, TomlDate, TomlError } from "smol-toml";

import { stringifyJson, type JsonIndent } from "@/tools/data/_table/format";
import type { CodeResult } from "@/tools/developer/_kit/code-result";
import { parseJson } from "@/tools/developer/json-formatter/logic";

/** The converted text, with sentences about anything that couldn't be carried over. */
export type Converted = { output: string; notes: string[] };

/** Marks whole numbers too large for JavaScript, so they can be written without quotes. */
const BIG = "\u0000big:";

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
  if (value && typeof value === "object" && !(value instanceof Date))
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        mapValues(item, change, [...path, key]),
      ]),
    );
  return change(value, path);
};

/** Converts TOML to JSON. Dates become text and very large whole numbers keep every digit. */
export const tomlToJson = (
  text: string,
  indent: JsonIndent,
): CodeResult<Converted> => {
  try {
    const special: string[] = [];
    const value = mapValues(
      parse(text, { integersAsBigInt: "asNeeded" }),
      (item, path) => {
        if (item instanceof TomlDate)
          return item.toISOString().replace(".000", "");
        if (typeof item === "bigint") return `${BIG}${item}`;
        if (typeof item === "number" && !Number.isFinite(item)) {
          special.push(pathText(path));
          return null;
        }
        return item;
      },
    );
    return {
      ok: true,
      value: {
        output: stringifyJson(value, indent).replace(
          /"\\u0000big:(-?\d+)"/g,
          "$1",
        ),
        notes: special.length
          ? [
              `JSON has no infinity or "not a number", so this became null: ${special.join(", ")}.`,
            ]
          : [],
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

/** Converts a JSON object to TOML. Keys with null are left out, because TOML has no null. */
export const jsonToToml = (text: string): CodeResult<Converted> => {
  const parsed = parseJson(text);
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
  const rounded = text
    .replace(/"(?:[^"\\]|\\.)*"/g, '""')
    .match(/-?\d{16,}(?![\d.eE])/g)
    ?.filter((digits) => !Number.isSafeInteger(Number(digits)));
  return {
    ok: true,
    value: {
      output: stringify(value as Record<string, unknown>),
      notes: [
        ...(dropped.length
          ? [`TOML has no null, so this was left out: ${dropped.join(", ")}.`]
          : []),
        ...(rounded?.length
          ? [
              `${rounded[0]} is too large to convert exactly and was rounded. Correct it in the result, or put it in quotes.`,
            ]
          : []),
      ],
    },
  };
};
