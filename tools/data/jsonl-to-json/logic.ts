import type { CsvIssue } from "../_table/csv";
import {
  parseJson,
  stringifyJson,
  type JsonError,
  type JsonIndent,
} from "../_table/format";

export type Direction = "jsonl-to-json" | "json-to-jsonl";

export type JsonlToJsonResult = {
  output: string;
  records: number;
  issues: CsvIssue[];
};

export type JsonToJsonlResult =
  | { ok: true; output: string; records: number }
  | { ok: false; error: JsonError };

/** Reads JSON Lines (one JSON value per line) into an array; lines that aren't valid JSON are listed and skipped. */
export const jsonlToJson = (
  text: string,
  indent: JsonIndent,
): JsonlToJsonResult | null => {
  if (!text.trim()) return null;
  const records: unknown[] = [];
  const issues: CsvIssue[] = [];
  text.split(/\r?\n/).forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const parsed = parseJson(trimmed);
    if (parsed.ok) records.push(parsed.value);
    else
      issues.push({
        line: index + 1,
        message: `${parsed.error.message} This line was skipped.`,
      });
  });
  return {
    output: stringifyJson(records, indent),
    records: records.length,
    issues,
  };
};

/** Writes a JSON array as JSON Lines, one compact value per line; any other value becomes a single line. */
export const jsonToJsonl = (text: string): JsonToJsonlResult => {
  const parsed = parseJson(text);
  if (!parsed.ok) return parsed;
  const items = Array.isArray(parsed.value) ? parsed.value : [parsed.value];
  return {
    ok: true,
    output:
      items.map((item) => JSON.stringify(item)).join("\n") +
      (items.length ? "\n" : ""),
    records: items.length,
  };
};
