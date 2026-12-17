import { checkGstin, type GstinCheck } from "@/lib/gstin";

/** The most numbers checked in one go; enough for a large vendor list without freezing the page. */
export const MAX_GSTINS = 5000;

export type GstinRow = GstinCheck & {
  /** True when the same number appeared earlier in the list. */
  repeated: boolean;
};

export type GstinReport = {
  rows: readonly GstinRow[];
  validCount: number;
  repeatedCount: number;
  /** How many entries were left out because the list was too long. */
  skipped: number;
};

/** Splits pasted text into entries: one per line, or separated by commas, semicolons or tabs. */
const splitEntries = (text: string): string[] =>
  text
    .split(/[\n\r,;\t]+/)
    .map((entry) => entry.trim())
    .filter(Boolean);

/** Checks every GSTIN in a pasted list and marks the repeats. */
export const checkGstinList = (text: string): GstinReport => {
  const entries = splitEntries(text);
  const seen = new Set<string>();
  const rows = entries.slice(0, MAX_GSTINS).map((entry) => {
    const result = checkGstin(entry);
    const repeated = seen.has(result.gstin);
    seen.add(result.gstin);
    return { ...result, repeated };
  });
  return {
    rows,
    validCount: rows.filter((row) => row.valid).length,
    repeatedCount: rows.filter((row) => row.repeated).length,
    skipped: Math.max(0, entries.length - MAX_GSTINS),
  };
};

/** Quotes a CSV cell, and disarms text that a spreadsheet would run as a formula. */
const csvCell = (text: string): string => {
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
};

/** Turns a report into a CSV file's text, ready for a spreadsheet. */
export const reportToCsv = (rows: readonly GstinRow[]): string =>
  [
    ["GSTIN", "Result", "State", "PAN", "Problem", "Did you mean", "Repeated"],
    ...rows.map((row) => [
      row.gstin,
      row.valid ? "Valid format" : "Not valid",
      row.parts?.state ?? "",
      row.parts?.pan ?? "",
      row.problem ?? "",
      row.suggestion ?? "",
      row.repeated ? "Yes" : "",
    ]),
  ]
    .map((cells) => cells.map(csvCell).join(","))
    .join("\r\n");
