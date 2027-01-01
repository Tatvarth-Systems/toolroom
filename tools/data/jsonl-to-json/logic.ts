import {
  readJsonText,
  writeJsonText,
  type JsonNode,
} from "@/tools/developer/_kit/json-text";

import type { CsvIssue } from "../_table/csv";
import { parseJson, type JsonError, type JsonIndent } from "../_table/format";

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
  const records: JsonNode[] = [];
  const issues: CsvIssue[] = [];
  text.split(/\r?\n/).forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const parsed = parseJson(trimmed);
    if (parsed.ok) records.push(readJsonText(trimmed));
    else
      issues.push({
        line: index + 1,
        message: `${parsed.error.message} This line was skipped.`,
      });
  });
  return {
    output: writeJsonText(
      { type: "array", items: records },
      indent === "none" ? "" : indent === "tab" ? "\t" : " ".repeat(+indent),
    ),
    records: records.length,
    issues,
  };
};

/** Writes a JSON array as JSON Lines, one compact value per line; any other value becomes a single line. */
export const jsonToJsonl = (text: string): JsonToJsonlResult => {
  const parsed = parseJson(text);
  if (!parsed.ok) return parsed;
  const node = readJsonText(text.replace(/^\uFEFF/, ""));
  const items = node.type === "array" ? node.items : [node];
  return {
    ok: true,
    output:
      items.map((item) => writeJsonText(item, "")).join("\n") +
      (items.length ? "\n" : ""),
    records: items.length,
  };
};
