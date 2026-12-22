/** Rows of text cells under one header row; every row has as many cells as there are headers. */
export type Table = { headers: string[]; rows: string[][] };

export type ColumnType = "empty" | "number" | "boolean" | "date" | "text";

/** A number written the way JSON and most code write it: no grouping, no leading zeros, no currency. */
const STRICT_NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/;
const ISO_DATE =
  /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;
const BOOLEAN = /^(?:true|false)$/i;
/** Western (1,234,567) or Indian (12,34,567) digit grouping. */
const GROUPED = /^\d{1,3}(?:,\d{3})+$|^\d{1,2}(?:,\d{2})*,\d{3}$/;

/** Turns header cells into usable, unique column names: blanks become "Column 3", repeats get "_2". */
export const uniqueHeaders = (
  cells: readonly string[],
  width: number,
): string[] => {
  const seen = new Map<string, number>();
  return Array.from({ length: width }, (_, index) => {
    const base = cells[index]?.trim() || `Column ${index + 1}`;
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    return count === 1 ? base : `${base}_${count}`;
  });
};

/** Builds a table from parsed rows, using the first row as headers or numbering the columns. */
export const toTable = (
  rows: readonly (readonly string[])[],
  hasHeader: boolean,
): Table => {
  const width = rows.reduce((widest, row) => Math.max(widest, row.length), 0);
  const body = hasHeader ? rows.slice(1) : rows;
  return {
    headers: uniqueHeaders(hasHeader ? (rows[0] ?? []) : [], width),
    rows: body.map((row) =>
      row.length === width
        ? [...row]
        : [...row, ...Array<string>(width - row.length).fill("")],
    ),
  };
};

/** Returns whether a cell is a plain number that can be written as a JSON number without losing anything. */
export const isStrictNumber = (cell: string): boolean => {
  if (!STRICT_NUMBER.test(cell)) return false;
  const digits = cell.replace(/[-.]|e.*$/gi, "").length;
  return digits <= 15;
};

/**
 * Reads a number the way people type it in spreadsheets: grouped digits in the
 * Western or Indian style, a currency sign, brackets for negatives. Codes with
 * leading zeros, such as PIN codes and phone numbers, are not numbers.
 */
export const parseLooseNumber = (cell: string): number | null => {
  const currency = /^(?:₹|Rs\.?|INR|\$|€|£)\s*/i;
  let text = cell.trim();
  let sign = 1;
  if (/^\(.*\)$/.test(text)) {
    sign = -1;
    text = text.slice(1, -1).trim();
  }
  text = text.replace(currency, "");
  if (/^[+-]/.test(text)) {
    if (text[0] === "-") sign = -sign;
    text = text.slice(1).replace(currency, "");
  }
  const [whole = "", fraction, ...rest] = text.split(".");
  if (rest.length > 0 || whole === "") return null;
  if (fraction !== undefined && !/^\d+$/.test(fraction)) return null;
  if (whole.includes(",") && !GROUPED.test(whole)) return null;
  const digits = whole.replaceAll(",", "");
  if (!/^\d+$/.test(digits) || (digits.length > 1 && digits.startsWith("0")))
    return null;
  const value = Number(
    fraction === undefined ? digits : `${digits}.${fraction}`,
  );
  return Number.isFinite(value) ? sign * value : null;
};

/** Returns whether a cell holds an ISO 8601 date or date-time. */
export const isIsoDate = (cell: string): boolean =>
  ISO_DATE.test(cell) && !Number.isNaN(Date.parse(cell.replace(" ", "T")));

/** Works out what kind of values a column holds, ignoring empty cells. */
export const inferColumnType = (values: readonly string[]): ColumnType => {
  const filled = values.map((value) => value.trim()).filter(Boolean);
  if (filled.length === 0) return "empty";
  if (filled.every(isStrictNumber)) return "number";
  if (filled.every((value) => BOOLEAN.test(value))) return "boolean";
  if (filled.every(isIsoDate)) return "date";
  return "text";
};

/** Returns one column's cells. */
export const columnValues = (table: Table, index: number): string[] =>
  table.rows.map((row) => row[index] ?? "");

export type CoerceOptions = {
  /** Plain numbers become JSON numbers. */
  numbers: boolean;
  /** true and false become JSON booleans. */
  booleans: boolean;
  /** Empty cells become null. */
  nulls: boolean;
};

/** Turns a cell into a JSON value according to the chosen rules; anything else stays a string. */
export const coerceCell = (cell: string, options: CoerceOptions): unknown => {
  if (options.nulls && cell === "") return null;
  if (options.numbers && isStrictNumber(cell)) return Number(cell);
  if (options.booleans && BOOLEAN.test(cell))
    return cell.toLowerCase() === "true";
  return cell;
};

export type SortDirection = "asc" | "desc";

const collator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: "base",
});

/** Compares two cells the way a person expects: numbers by value, text alphabetically with digits in order, blanks last. */
export const compareCells = (a: string, b: string): number => {
  if (a === "" || b === "") return a === b ? 0 : a === "" ? 1 : -1;
  const x = parseLooseNumber(a);
  const y = parseLooseNumber(b);
  if (x !== null && y !== null) return x - y;
  return collator.compare(a, b);
};

/** Returns row positions in sorted order, keeping equal rows in their original order; blanks stay last either way. */
export const sortRowIndexes = (
  rows: readonly (readonly string[])[],
  column: number,
  direction: SortDirection,
  indexes: readonly number[] = rows.map((_, index) => index),
): number[] => {
  // Parse each cell once up front: comparing would otherwise re-read numbers millions of times on big files.
  const keys = new Map<number, { text: string; number: number | null }>();
  for (const index of indexes) {
    const text = rows[index][column] ?? "";
    keys.set(index, {
      text,
      number: text === "" ? null : parseLooseNumber(text),
    });
  }
  const sign = direction === "asc" ? 1 : -1;
  return [...indexes].sort((i, j) => {
    const a = keys.get(i)!;
    const b = keys.get(j)!;
    if (a.text === "" || b.text === "")
      return (a.text === b.text ? 0 : a.text === "" ? 1 : -1) || i - j;
    const order =
      a.number !== null && b.number !== null
        ? a.number - b.number
        : collator.compare(a.text, b.text);
    return sign * order || i - j;
  });
};
