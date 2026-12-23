import { utils, write, type CellObject, type WorkSheet } from "xlsx";

import type { Cell, FileList } from "./logic";

const DAY = 86_400_000;
const EXCEL_EPOCH = Date.UTC(1899, 11, 30);
/** Excel doesn't take more links than this on one sheet. */
const MOST_LINKS = 65_530;
const MOST_ROWS = 1_048_576;
const WIDEST = 60;

/** Turns a cell into one of Excel, so that sizes and dates can be sorted and added up. */
const toExcel = (cell: Cell, links: boolean): CellObject => {
  if (cell.kind === "number") return { t: "n", v: cell.value };
  if (cell.kind === "date") {
    // Excel knows no time zones, so it gets the time that a clock here shows.
    const local = cell.time - new Date(cell.time).getTimezoneOffset() * 60_000;
    return { t: "n", v: (local - EXCEL_EPOCH) / DAY, z: "yyyy-mm-dd hh:mm" };
  }
  return {
    t: "s",
    v: cell.text,
    ...(links && cell.link && { l: { Target: cell.link } }),
  };
};

/** Builds an Excel workbook from a list of files and returns its bytes. */
export const buildWorkbook = (
  { headers, rows }: FileList,
  links: boolean,
): Uint8Array<ArrayBuffer> => {
  if (rows.length >= MOST_ROWS)
    throw new Error(
      "Excel holds 1,048,576 rows at most. Save the list as CSV instead.",
    );
  const linked = rows[0]?.filter(
    (cell) => cell.kind === "text" && cell.link,
  ).length;
  const withLinks = links && rows.length * (linked ?? 0) <= MOST_LINKS;
  const sheet: WorkSheet = utils.aoa_to_sheet([headers]);
  rows.forEach((row, r) =>
    row.forEach((cell, c) => {
      sheet[utils.encode_cell({ r: r + 1, c })] = toExcel(cell, withLinks);
    }),
  );
  sheet["!ref"] = utils.encode_range({
    s: { r: 0, c: 0 },
    e: { r: rows.length, c: Math.max(0, headers.length - 1) },
  });
  sheet["!autofilter"] = { ref: sheet["!ref"] };
  sheet["!cols"] = headers.map((header, column) => ({
    wch: Math.min(
      WIDEST,
      rows
        .slice(0, 1000)
        .reduce(
          (widest, row) => Math.max(widest, row[column].text.length),
          header.length + 3,
        ) + 2,
    ),
  }));
  const book = utils.book_new();
  utils.book_append_sheet(book, sheet, "Files");
  return new Uint8Array(
    write(book, { type: "array", bookType: "xlsx", compression: true }),
  );
};
