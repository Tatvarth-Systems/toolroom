/** Rows of text cells under one header row; every row has as many cells as there are headers. */
export type Table = { headers: string[]; rows: string[][] };

export type ColumnType = "empty" | "number" | "boolean" | "date" | "text";

/** A number written the way JSON and most code write it: no grouping, no leading zeros, no currency. */
const STRICT_NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/;
const ISO_DATE =
  /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;
const BOOLEAN = /^(?:true|false)$/i;
/** Western (1,234,567) or Indian (12,34,567 and 100,00,00,000) digit grouping. */
const GROUPED =
  /^\d{1,3}(?:,\d{3})+$|^\d{1,2}(?:,\d{2})*,\d{3}$|^\d{3},\d{2},\d{2},\d{3}$/;
const CURRENCY = /^(?:₹|Rs\.?|INR|US\$|\$|USD|€|EUR|£|GBP|AED)(?![A-Za-z])\s*/i;

/** Turns header cells into usable, unique column names: blanks become "Column 3", repeats get "_2". */
export const uniqueHeaders = (
  cells: readonly string[],
  width: number,
): string[] => {
  const names = Array.from(
    { length: width },
    (_, index) => cells[index]?.trim() || `Column ${index + 1}`,
  );
  const taken = new Set(names);
  const seen = new Map<string, number>();
  return names.map((base) => {
    let count = (seen.get(base) ?? 0) + 1;
    // A column that is really called "a_2" keeps its name, so the repeat of "a" becomes "a_3".
    while (count > 1 && taken.has(`${base}_${count}`)) count += 1;
    seen.set(base, count);
    if (count === 1) return base;
    taken.add(`${base}_${count}`);
    return `${base}_${count}`;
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

/** Returns the header row as it is in the file, as wide as the table, for writing it back unchanged. */
export const originalHeader = (
  rows: readonly (readonly string[])[],
  width: number,
): string[] =>
  Array.from({ length: width }, (_, index) => rows[0]?.[index] ?? "");

/** Returns whether a cell is a plain number that can be written as a JSON number without losing anything. */
export const isStrictNumber = (cell: string): boolean => {
  if (!STRICT_NUMBER.test(cell)) return false;
  const digits = cell.replace(/[-.]|e.*$/gi, "");
  const value = Number(cell);
  // 1e400 would turn into infinity and 1e-400 into zero.
  return (
    digits.length <= 15 &&
    Number.isFinite(value) &&
    (value !== 0 || !/[1-9]/.test(digits))
  );
};

/**
 * Reads a number the way people type it in spreadsheets: grouped digits in the
 * Western or Indian style, a currency sign, brackets for negatives. Codes with
 * leading zeros, such as PIN codes and phone numbers, are not numbers.
 */
export const parseLooseNumber = (cell: string): number | null => {
  // U+2212 is the true minus sign that some programs and web pages write.
  let text = cell.trim().replace("\u2212", "-").replace(CURRENCY, "");
  let sign = 1;
  if (/^\(.*\)$/.test(text)) {
    sign = -1;
    text = text.slice(1, -1).trim().replace(CURRENCY, "");
  }
  if (/^[+-]/.test(text)) {
    if (text[0] === "-") sign = -sign;
    text = text.slice(1).trim().replace(CURRENCY, "");
  }
  // Scientific notation needs its sign: 12E3 is more often a product code.
  if (/^\d(?:\.\d+)?e[+-]\d{1,3}$/i.test(text)) {
    const value = Number(text);
    return Number.isFinite(value) ? sign * value : null;
  }
  const [whole = "", fraction, ...rest] = text.split(".");
  if (rest.length > 0) return null;
  if (whole === "")
    return fraction !== undefined && /^\d+$/.test(fraction)
      ? sign * Number(`0.${fraction}`)
      : null;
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

/** Tells whether a date is in the calendar, for any year. */
export const isRealDate = (year: number, month: number, day: number): boolean =>
  month >= 1 &&
  month <= 12 &&
  day >= 1 &&
  // Leap years repeat every 400 years, and JavaScript reads years below 100 as 19xx.
  day <= new Date(Date.UTC(2000 + (year % 400), month, 0)).getUTCDate();

/** Returns whether a cell holds an ISO 8601 date or date-time that exists in the calendar. */
export const isIsoDate = (cell: string): boolean => {
  const match = ISO_DATE.exec(cell);
  if (!match) return false;
  const [year, month, day, hour, minute, second] = match
    .slice(1, 7)
    .map((part) => Number(part ?? 0));
  return (
    isRealDate(year, month, day) && hour <= 23 && minute <= 59 && second <= 59
  );
};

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
