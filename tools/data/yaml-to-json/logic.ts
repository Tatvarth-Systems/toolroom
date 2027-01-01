import { parseAllDocuments, stringify } from "yaml";

import {
  ExactNumber,
  parseExactJson,
  repeatedNote,
  writeExact,
} from "../_table/exact-json";
import type { JsonError, JsonIndent } from "../_table/format";
import { isJsonObject } from "../_table/json-path";

export type Direction = "yaml-to-json" | "json-to-yaml";

export type ConvertResult =
  | { ok: true; output: string; documents: number; notes: string[] }
  | { ok: false; error: JsonError };

/** Removes the caret drawing and position the yaml library appends, keeping the plain sentence. */
const shortMessage = (message: string): string =>
  message.split("\n")[0].replace(/ at line \d+, column \d+:?$/, "");

/** Turns what JSON has no word for into the nearest thing it has, noting each loss. */
const toJsonValue = (value: unknown, notes: Set<string>): unknown => {
  if (typeof value === "bigint")
    return Number.isSafeInteger(Number(value))
      ? Number(value)
      : new ExactNumber(String(value));
  if (typeof value === "number" && !Number.isFinite(value)) {
    notes.add('JSON has no infinity or "not a number", so those became null.');
    return null;
  }
  if (value instanceof Uint8Array) {
    notes.add("Binary data became Base64 text.");
    return btoa(
      Array.from(value, (byte) => String.fromCharCode(byte)).join(""),
    );
  }
  if (value instanceof Set)
    return [...value].map((item) => toJsonValue(item, notes));
  if (value instanceof Map)
    return Object.fromEntries(
      [...value].map(([key, item]) => [String(key), toJsonValue(item, notes)]),
    );
  if (Array.isArray(value))
    return value.map((item) => toJsonValue(item, notes));
  return isJsonObject(value)
    ? Object.fromEntries(
        Object.entries(value).map(([key, item]) => [
          key,
          toJsonValue(item, notes),
        ]),
      )
    : value;
};

/** Converts YAML (one document or several separated by ---) to JSON. Several documents become an array. */
export const yamlToJson = (text: string, indent: JsonIndent): ConvertResult => {
  if (!text.trim())
    return { ok: false, error: { message: "Enter some YAML to get started." } };
  const documents = parseAllDocuments(text, {
    merge: true,
    intAsBigInt: true,
  });
  // A file with only comments holds no document at all.
  if (!documents.length || !Array.isArray(documents))
    return { ok: true, output: "null", documents: 0, notes: [] };
  for (const document of documents) {
    const [error] = document.errors;
    if (error) {
      const position = error.linePos?.[0];
      return {
        ok: false,
        error: {
          message: shortMessage(error.message),
          line: position?.line,
          column: position?.col,
        },
      };
    }
  }
  try {
    const notes = new Set(
      documents.flatMap((document) =>
        document.warnings.map((warning) => {
          const tag = /^Unresolved tag: (\S+)/.exec(warning.message)?.[1];
          return tag
            ? `JSON has no tags, so ${tag} was left out and only its value kept.`
            : `${shortMessage(warning.message)}.`;
        }),
      ),
    );
    const values = documents.map((document) =>
      toJsonValue(document.toJS(), notes),
    );
    return {
      ok: true,
      output: writeExact(
        values.length === 1 ? values[0] : values,
        indent === "none"
          ? undefined
          : indent === "tab"
            ? "\t"
            : Number(indent),
      ),
      documents: values.length,
      notes: [...notes],
    };
  } catch (error) {
    return {
      ok: false,
      error: {
        message:
          error instanceof Error
            ? error.message
            : "This YAML can't be converted.",
      },
    };
  }
};

/** Marks exact numbers, which the YAML library would round, as text that is put back afterwards. */
const markNumbers = (value: unknown): unknown => {
  if (value instanceof ExactNumber) return `\u0000${value.text}`;
  if (Array.isArray(value)) return value.map(markNumbers);
  return isJsonObject(value)
    ? Object.fromEntries(
        Object.entries(value).map(([key, item]) => [key, markNumbers(item)]),
      )
    : value;
};

/** Converts JSON to YAML with the given indentation, without folding long lines. */
export const jsonToYaml = (text: string, indent: 2 | 4): ConvertResult => {
  const parsed = parseExactJson(text);
  if (!parsed.ok) return parsed;
  return {
    ok: true,
    output: stringify(markNumbers(parsed.value), {
      indent,
      lineWidth: 0,
      // Quotes words such as NO and 12:30 that YAML 1.1 programs (PyYAML, for one) read as false and a number.
      compat: "yaml-1.1",
      // With four spaces the library writes a wrong indent for text blocks that start with a space.
      blockQuote: indent === 2,
      aliasDuplicateObjects: false,
    }).replace(/"\\0([-+.\deE]+)"/g, "$1"),
    documents: 1,
    notes: repeatedNote(parsed.repeated),
  };
};
