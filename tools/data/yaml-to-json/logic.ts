import { parseAllDocuments, stringify } from "yaml";

import {
  parseJson,
  stringifyJson,
  type JsonError,
  type JsonIndent,
} from "../_table/format";

export type Direction = "yaml-to-json" | "json-to-yaml";

export type ConvertResult =
  | { ok: true; output: string; documents: number }
  | { ok: false; error: JsonError };

/** Removes the caret drawing and position the yaml library appends, keeping the plain sentence. */
const shortMessage = (message: string): string =>
  message.split("\n")[0].replace(/ at line \d+, column \d+:?$/, "");

/** Converts YAML (one document or several separated by ---) to JSON. Several documents become an array. */
export const yamlToJson = (text: string, indent: JsonIndent): ConvertResult => {
  if (!text.trim())
    return { ok: false, error: { message: "Enter some YAML to get started." } };
  const documents = parseAllDocuments(text, { merge: true });
  if (!Array.isArray(documents))
    return { ok: true, output: "null", documents: 0 };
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
    const values = documents.map((document) => document.toJS());
    return {
      ok: true,
      output: stringifyJson(values.length === 1 ? values[0] : values, indent),
      documents: values.length,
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

/** Converts JSON to YAML with the given indentation, without folding long lines. */
export const jsonToYaml = (text: string, indent: 2 | 4): ConvertResult => {
  const parsed = parseJson(text);
  if (!parsed.ok) return parsed;
  return {
    ok: true,
    output: stringify(parsed.value, { indent, lineWidth: 0 }),
    documents: 1,
  };
};
