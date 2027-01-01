import { utils, write, type CellObject, type WorkSheet } from "xlsx";

import { isStrictNumber } from "../_table/table";
import { rowsFromText } from "./rows";

export { rowsFromText } from "./rows";

export type SheetSource = { name: string; text: string };

export type BuildOptions = {
  /** Turns plain numbers, TRUE/FALSE and ISO dates into real Excel values; everything else stays text. */
  detectTypes: boolean;
  /** The first row is a header: it stays text and gets filter buttons. */
  hasHeader: boolean;
  /** Sizes each column to fit its contents. */
  fitColumns: boolean;
};

const ISO_DATE =
  /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/;
const MAX_WIDTH = 50;
const EXCEL_EPOCH = Date.UTC(1899, 11, 30);
const DAY = 86_400_000;

/** Turns an ISO date or local date-time without a zone into an Excel date serial, or null. */
export const isoToSerial = (
  text: string,
): { serial: number; time: boolean } | null => {
  const match = ISO_DATE.exec(text);
  if (!match) return null;
  const [, y, m, d, hh = "0", mm = "0", ss = "0"] = match;
  const ms = Date.UTC(
    Number(y),
    Number(m) - 1,
    Number(d),
    Number(hh),
    Number(mm),
    Number(ss),
  );
  const check = new Date(ms);
  // Excel has no dates before 1900.
  if (
    Number(y) < 1900 ||
    check.getUTCMonth() !== Number(m) - 1 ||
    check.getUTCDate() !== Number(d) ||
    Number(hh) > 23 ||
    Number(mm) > 59 ||
    Number(ss) > 59
  )
    return null;
  const serial = (ms - EXCEL_EPOCH) / DAY;
  // Excel counts a 29 February 1900 that never was, so the days before it are one lower.
  return {
    serial: serial < 61 ? serial - 1 : serial,
    time: match[4] !== undefined,
  };
};

/** Builds an Excel cell for one value of text. */
export const toCell = (text: string, detectTypes: boolean): CellObject => {
  if (detectTypes) {
    // 1E10 and 12E3 are more often codes than numbers, so they stay text.
    if (isStrictNumber(text) && !/e/i.test(text))
      return { t: "n", v: Number(text) };
    if (/^(?:true|false)$/i.test(text))
      return { t: "b", v: text.toLowerCase() === "true" };
    const date = isoToSerial(text);
    if (date)
      return {
        t: "n",
        v: date.serial,
        z: date.time ? "yyyy-mm-dd hh:mm:ss" : "yyyy-mm-dd",
      };
  }
  return { t: "s", v: text };
};

const MAX_ROWS = 1_048_576;
const MAX_COLUMNS = 16_384;
const MAX_CELL = 32_767;

/** Thrown when data doesn't fit in an Excel sheet; its message is meant for people. */
export class SheetLimitError extends Error {
  name = "SheetLimitError";
}

/** Makes a valid, unique Excel sheet name: at most 31 characters, none of \ / ? * [ ] : and not "History", which Excel keeps for itself. */
export const sheetName = (raw: string, taken: Set<string>): string => {
  const base =
    raw
      .replace(/\.[^.]+$/, "")
      .replace(/[\\/?*[\]:]+/g, " ")
      .replace(/^'+|'+$/g, "")
      .trim() || "Sheet";
  let name = base.slice(0, 31).replace(/'+$/, "");
  if (/^history$/i.test(name)) name = `${name} 1`;
  for (let count = 2; taken.has(name.toLowerCase()); count += 1) {
    const suffix = ` (${count})`;
    name = `${base.slice(0, 31 - suffix.length)}${suffix}`;
  }
  taken.add(name.toLowerCase());
  return name;
};

/** Builds one worksheet from rows of text. */
export const buildSheet = (
  rows: readonly (readonly string[])[],
  options: BuildOptions,
): WorkSheet => {
  const sheet = utils.aoa_to_sheet([]);
  const width = rows.reduce((widest, row) => Math.max(widest, row.length), 0);
  if (rows.length > MAX_ROWS || width > MAX_COLUMNS)
    throw new SheetLimitError(
      "An Excel sheet holds at most 1,048,576 rows and 16,384 columns. Split the data with the CSV Splitter first.",
    );
  rows.forEach((row, r) => {
    row.forEach((text, c) => {
      if (text === "") return;
      if (text.length > MAX_CELL)
        throw new SheetLimitError(
          `Cell ${utils.encode_cell({ r, c })} has ${text.length.toLocaleString("en-US")} characters. An Excel cell holds at most 32,767.`,
        );
      sheet[utils.encode_cell({ r, c })] = toCell(
        text,
        options.detectTypes && !(options.hasHeader && r === 0),
      );
    });
  });
  if (rows.length && width) {
    sheet["!ref"] = utils.encode_range({
      s: { r: 0, c: 0 },
      e: { r: rows.length - 1, c: width - 1 },
    });
    if (options.hasHeader) sheet["!autofilter"] = { ref: sheet["!ref"] };
  }
  if (options.fitColumns) {
    sheet["!cols"] = Array.from({ length: width }, (_, c) => ({
      wch: Math.min(
        MAX_WIDTH,
        Math.max(8, ...rows.slice(0, 500).map((row) => (row[c] ?? "").length)) +
          2,
      ),
    }));
  }
  return sheet;
};

/** Builds an .xlsx workbook with one sheet per source; returns the file's bytes. */
export const buildWorkbook = (
  sources: readonly SheetSource[],
  options: BuildOptions,
): Uint8Array => {
  const book = utils.book_new();
  const taken = new Set<string>();
  for (const source of sources) {
    const { rows } = rowsFromText(source.text);
    utils.book_append_sheet(
      book,
      buildSheet(rows, options),
      sheetName(source.name, taken),
    );
  }
  return new Uint8Array(
    write(book, { type: "array", bookType: "xlsx", compression: true }),
  );
};
