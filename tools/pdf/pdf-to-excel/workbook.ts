import { utils, write, type CellObject, type WorkSheet } from "xlsx";

import { isoToSerial, sheetName } from "@/tools/data/csv-to-excel/logic";

import { plainText, type Value } from "./values";

export type NamedTable = { name: string; values: Value[][] };

/** Widest column, in letters, so that one long entry doesn't push the rest out of sight. */
const WIDEST = 60;

/** Makes the cell for one value. */
const toCell = (value: Value): CellObject => {
  if (value.kind === "number")
    return { t: "n", v: value.value, z: value.format };
  const date = value.kind === "date" ? isoToSerial(value.iso) : null;
  return date
    ? {
        t: "n",
        v: date.serial,
        z: date.time ? "dd-mmm-yyyy hh:mm" : "dd-mmm-yyyy",
      }
    : { t: "s", v: plainText(value) };
};

/** Makes a sheet out of rows. */
const toSheet = (rows: readonly Value[][]): WorkSheet => {
  const sheet = utils.aoa_to_sheet([]);
  const width = Math.max(1, ...rows.map((row) => row.length));
  const letters = Array<number>(width).fill(8);
  rows.forEach((row, r) =>
    row.forEach((value, c) => {
      const text = plainText(value);
      if (!text) return;
      sheet[utils.encode_cell({ r, c })] = toCell(value);
      const longest = Math.max(...text.split("\n").map(({ length }) => length));
      letters[c] = Math.max(letters[c], Math.min(WIDEST, longest + 2));
    }),
  );
  sheet["!ref"] = utils.encode_range({
    s: { r: 0, c: 0 },
    e: { r: Math.max(0, rows.length - 1), c: width - 1 },
  });
  sheet["!cols"] = letters.map((wch) => ({ wch }));
  return sheet;
};

/** Builds an Excel file with a sheet for each table, or with all of them below each other. */
export const buildWorkbook = (
  tables: readonly NamedTable[],
  isOneSheet: boolean,
): Uint8Array<ArrayBuffer> => {
  const book = utils.book_new();
  const taken = new Set<string>();
  const sheets = isOneSheet
    ? [
        {
          name: "Tables",
          values: tables.flatMap(({ values }, index) =>
            index ? [[], ...values] : values,
          ),
        },
      ]
    : tables;
  for (const { name, values } of sheets)
    utils.book_append_sheet(book, toSheet(values), sheetName(name, taken));
  return new Uint8Array(
    write(book, { type: "array", bookType: "xlsx", compression: true }),
  );
};
