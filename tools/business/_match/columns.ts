import { parseLooseNumber } from "@/tools/data/_table/table";

/** One sheet of a file, as rows of text. */
export type Sheet = { name: string; rows: string[][] };

/** Something a matching tool looks for in a file, with the headings it usually has, best first. */
export type FieldSpec = {
  id: string;
  label: string;
  patterns: readonly RegExp[];
};

export type Layout = {
  /** Heading of each column, or "Column 3" where there is none. */
  headers: string[];
  /** Index of the first row under the headings. */
  firstRow: number;
  /** Column of each field; missing when it wasn't found. */
  columns: Readonly<Record<string, number>>;
};

/** Rows looked at for headings; exports often begin with a title and an address. */
const HEADING_ROWS = 40;

/** Makes a heading easy to compare. */
const plain = (heading: string): string =>
  heading
    .toLowerCase()
    .replace(/[\s_.]+/g, " ")
    .trim();

/** Finds a column for each field; a column is used once, and fields first in the list choose first. */
export const guessColumns = (
  headers: readonly string[],
  fields: readonly FieldSpec[],
): Record<string, number> => {
  const names = headers.map(plain);
  const columns: Record<string, number> = {};
  const used = new Set<number>();
  for (const { id, patterns } of fields)
    for (const pattern of patterns) {
      const index = names.findIndex(
        (name, column) => name && !used.has(column) && pattern.test(name),
      );
      if (index < 0) continue;
      columns[id] = index;
      used.add(index);
      break;
    }
  return columns;
};

/**
 * Finds the headings of a sheet. Two rows are tried together too, because government files put
 * "Tax amount" in one row and "Central tax" under it.
 */
export const findLayout = (
  { rows }: Sheet,
  fields: readonly FieldSpec[],
): Layout => {
  const width = Math.max(0, ...rows.slice(0, 200).map((row) => row.length));
  /** Fills the gaps in a list of headings. */
  const named = (cells: readonly string[]) =>
    Array.from(
      { length: width },
      (_, index) => cells[index]?.trim() || `Column ${index + 1}`,
    );
  let best: Layout = { headers: named([]), firstRow: 0, columns: {} };
  let most = 1;
  const limit = Math.min(rows.length, HEADING_ROWS);
  for (let row = 0; row < limit; row += 1)
    for (const height of [1, 2]) {
      if (row + height > rows.length) continue;
      const cells = Array.from(
        { length: width },
        (_, column) =>
          (height === 2 && rows[row + 1][column]?.trim()) ||
          rows[row][column] ||
          "",
      );
      const columns = guessColumns(cells, fields);
      const found = Object.keys(columns).length;
      if (found <= most) continue;
      most = found;
      best = { headers: named(cells), firstRow: row + height, columns };
    }
  return best;
};

/** Reads an amount in paise, with "Cr" or "Dr" and a minus at the end allowed; 0 for a blank or a dash. */
export const readPaise = (cell = ""): number | undefined => {
  const text = cell
    .replace(/\s*(?:cr|dr)\.?$/i, "")
    .replace("−", "-")
    .trim();
  if (!text || /^-+$/.test(text)) return 0;
  const turned = /^[^-].*-$/.test(text) ? `-${text.slice(0, -1)}` : text;
  // Bank files write 000500.00 or .50, which are no plain numbers elsewhere.
  const value = parseLooseNumber(
    turned.replace(/^(-?)0+(?=\d)/, "$1").replace(/^(-?)\./, "$10."),
  );
  return value === null ? undefined : Math.round(value * 100);
};
