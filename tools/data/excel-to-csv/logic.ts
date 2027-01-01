import { read, SSF, utils, type CellObject, type WorkSheet } from "xlsx";

import { writeCsv, type Delimiter } from "../_table/csv";
import { stringifyJson, type JsonIndent } from "../_table/format";
import { coerceCell, toTable } from "../_table/table";

/** "shown" keeps what Excel displays (1,234.50, 31/01/2026); "plain" gives raw values (1234.5, 2026-01-31). */
export type ValueMode = "shown" | "plain";

export type SheetRows = { name: string; hidden: boolean; rows: string[][] };

export type ReadOptions = {
  mode: ValueMode;
  /** Copies a merged cell's value into every cell it covers instead of only the first. */
  fillMerged: boolean;
};

/** Pads a number with leading zeros. */
const pad = (value: number, length = 2): string =>
  String(value).padStart(length, "0");

/** Turns an Excel date serial into an ISO date, date-time or time, without any time zone shift. */
export const serialToIso = (serial: number, date1904 = false): string => {
  const parts = SSF.parse_date_code(serial, { date1904 });
  const time = `${pad(parts.H)}:${pad(parts.M)}:${pad(parts.S)}`;
  if (serial < 1 && !date1904) return time;
  const date = `${pad(parts.y, 4)}-${pad(parts.m)}-${pad(parts.d)}`;
  return Number.isInteger(serial) ? date : `${date}T${time}`;
};

/** Writes a duration in days as hours that may pass 24, e.g. 27:30:00. */
const elapsed = (days: number): string => {
  const seconds = Math.round(Math.abs(days) * 86_400);
  return `${days < 0 ? "-" : ""}${pad(Math.floor(seconds / 3600))}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;
};

/** Writes the day number of a date cell as ISO text, going by its format: a duration, a time of day or a date. */
const dateText = (serial: number, format: string, date1904: boolean) => {
  if (/\[[hms]+\]/i.test(format)) return elapsed(serial);
  const codes = format.replace(/"[^"]*"|\[[^\]]*\]|\\./g, "");
  return serial >= 0 && serial < 1 && !/[yd]/i.test(codes)
    ? elapsed(serial)
    : serialToIso(serial, date1904);
};

const LAKH =
  /^(?:\[\$([^\]-]*)[^\]]*\]|"([^"]*)"|([₹$€£]))?(\s*)#,##,##0(?:\.(0+))?$/;

/** Writes a number in Excel's lakh format (#,##,##0), which the spreadsheet library doesn't know; null for other formats. */
const lakhText = (value: number, format: string): string | null => {
  const match = LAKH.exec(format.split(";")[0]);
  if (!match) return null;
  const places = match[5]?.length ?? 0;
  const amount = Math.abs(value).toLocaleString("en-IN", {
    minimumFractionDigits: places,
    maximumFractionDigits: places,
  });
  return `${value < 0 ? "-" : ""}${match[1] ?? match[2] ?? match[3] ?? ""}${match[4]}${amount}`;
};

/** Reads one cell as text in the chosen mode. */
export const cellText = (
  cell: CellObject | undefined,
  mode: ValueMode,
  date1904 = false,
): string => {
  if (!cell || cell.t === "z" || cell.v === undefined || cell.v === null)
    return cell?.w ?? "";
  if (cell.t === "e") return cell.w ?? "#ERROR";
  if (mode === "shown" && cell.w !== undefined)
    return (
      (cell.t === "n" &&
        typeof cell.v === "number" &&
        cell.z !== undefined &&
        lakhText(cell.v, String(cell.z))) ||
      cell.w
    );
  if (cell.t === "b") return cell.v ? "TRUE" : "FALSE";
  if (cell.t === "d")
    return cell.v instanceof Date ? cell.v.toISOString() : String(cell.v);
  if (cell.t === "n" && typeof cell.v === "number") {
    return cell.z !== undefined && SSF.is_date(cell.z)
      ? dateText(cell.v, String(cell.z), date1904)
      : String(cell.v);
  }
  return String(cell.v);
};

/** Turns a worksheet into rows of text, dropping empty rows and columns at the end. */
const sheetRows = (
  sheet: WorkSheet,
  options: ReadOptions,
  date1904: boolean,
): string[][] => {
  const ref = sheet["!ref"];
  if (!ref) return [];
  const range = utils.decode_range(ref);
  const dense = sheet["!data"] as CellObject[][] | undefined;
  /** Finds a cell in a dense or sparse sheet. */
  const cellAt = (r: number, c: number): CellObject | undefined =>
    dense
      ? dense[r]?.[c]
      : (sheet[utils.encode_cell({ r, c })] as CellObject | undefined);

  const rows: string[][] = [];
  for (let r = range.s.r; r <= range.e.r; r += 1) {
    const row: string[] = [];
    for (let c = range.s.c; c <= range.e.c; c += 1)
      row.push(cellText(cellAt(r, c), options.mode, date1904));
    rows.push(row);
  }

  if (options.fillMerged) {
    for (const merge of sheet["!merges"] ?? []) {
      const value = rows[merge.s.r - range.s.r]?.[merge.s.c - range.s.c] ?? "";
      for (let r = merge.s.r; r <= merge.e.r; r += 1) {
        for (let c = merge.s.c; c <= merge.e.c; c += 1) {
          const row = rows[r - range.s.r];
          if (row && c - range.s.c < row.length) row[c - range.s.c] = value;
        }
      }
    }
  }

  while (rows.length && rows.at(-1)?.every((cell) => cell === "")) rows.pop();
  let width = 0;
  for (const row of rows) {
    for (let c = row.length - 1; c >= width; c -= 1) {
      if (row[c] !== "") {
        width = c + 1;
        break;
      }
    }
  }
  return rows.map((row) => row.slice(0, width));
};

/** Opens a workbook (xlsx, xlsm, xlsb, xls or ods) and returns every sheet as rows of text. */
export const readWorkbook = (
  bytes: Uint8Array,
  options: ReadOptions,
): SheetRows[] => {
  const book = read(bytes, {
    type: "array",
    dense: true,
    cellNF: true,
    cellDates: false,
  });
  const date1904 = Boolean(book.Workbook?.WBProps?.date1904);
  return book.SheetNames.map((name, index) => ({
    name,
    hidden: Boolean(book.Workbook?.Sheets?.[index]?.Hidden),
    rows: sheetRows(book.Sheets[name], options, date1904),
  }));
};

export type ExportFormat = "csv" | "json";

export type ExportOptions = {
  format: ExportFormat;
  delimiter: Delimiter;
  bom: boolean;
  /** For JSON: use the first row as keys. */
  hasHeader: boolean;
  indent: JsonIndent;
};

/** Writes one sheet's rows as CSV or as JSON records. */
export const exportSheet = (
  rows: string[][],
  options: ExportOptions,
): string => {
  if (options.format === "csv")
    return writeCsv(rows, { delimiter: options.delimiter, bom: options.bom });
  const table = toTable(rows, options.hasHeader);
  const typed = { numbers: true, booleans: true, nulls: false };
  const records = table.rows.map((row) =>
    Object.fromEntries(
      table.headers.map((header, index) => [
        header,
        coerceCell(row[index], typed),
      ]),
    ),
  );
  return stringifyJson(records, options.indent);
};

/** Makes a sheet name safe to use as a file name. */
export const sheetFileName = (sheet: string, extension: string): string =>
  `${sheet.replace(/[\\/:*?"<>|]+/g, "_").trim() || "Sheet"}.${extension}`;
