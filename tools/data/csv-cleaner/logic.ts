import { parseDateLoose, type DateOrder } from "../_table/dates";
import { removeInvisible } from "../_table/invisible";
import { parseLooseNumber, type Table } from "../_table/table";

/** Clean-up steps that apply to every cell. */
export type CellStep = "invisible" | "quotes" | "trim" | "collapse";

/** What to do with one column's values. */
export type ColumnAction =
  | "keep"
  | "upper"
  | "lower"
  | "title"
  | "sentence"
  | "number"
  | "date"
  | "phone";

export type FindReplace = {
  find: string;
  replace: string;
  regex: boolean;
  matchCase: boolean;
  /** Column to search, or -1 for every column. */
  column: number;
};

export type CleanOptions = {
  cellSteps: Record<CellStep, boolean>;
  removeEmptyRows: boolean;
  removeEmptyColumns: boolean;
  /** One action per column; missing entries mean "keep". */
  columnActions: readonly ColumnAction[];
  dateOrder: DateOrder;
  replace: FindReplace | null;
};

/** Values a column action couldn't convert, left as they were. */
export type Unconverted = { column: number; count: number; examples: string[] };

export type CleanResult = {
  table: Table;
  /** How many cells each step changed, or rows and columns it removed, by step name. */
  changes: { step: string; count: number }[];
  unconverted: Unconverted[];
  /** Set when the find pattern isn't a valid regular expression. */
  replaceError?: string;
};

const ODD_SPACES = /[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g;

/** Removes zero-width and control characters and turns non-breaking and other odd spaces into plain ones. */
export const fixInvisible = (cell: string): string =>
  removeInvisible(cell).replace(ODD_SPACES, " ");

/** Turns curly quotes into straight ones and long dashes into hyphens. */
export const straightenQuotes = (cell: string): string =>
  cell
    .replace(/[\u2018\u2019\u201A\u201B\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F\u2033]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, "-");

/** Turns runs of spaces and tabs into one space, line by line. */
export const collapseSpaces = (cell: string): string =>
  cell.replace(/[ \t]{2,}/g, " ");

/** Capitalises the first letter of each word, e.g. "MARY-JANE o'neil" → "Mary-Jane O'neil". */
export const titleCase = (cell: string): string =>
  cell
    .toLocaleLowerCase()
    .replace(
      /(^|[\s\-(/."\u2018\u201C«])(\p{L})/gu,
      (_, before: string, letter: string) =>
        before + letter.toLocaleUpperCase(),
    );

/** Lower-cases text and capitalises the first letter of each sentence. */
export const sentenceCase = (cell: string): string =>
  cell
    .toLocaleLowerCase()
    .replace(
      /(^\s*|[.!?]\s+)(\p{L})/gu,
      (_, before: string, letter: string) =>
        before + letter.toLocaleUpperCase(),
    );

/** Keeps only the digits of a phone number, plus a leading +; null when it contains letters or more than one number. */
export const phoneDigits = (cell: string): string | null => {
  if (/\p{L}/u.test(cell)) return null;
  const parts = cell.split(/[/;|,\n]/);
  if (
    parts.length > 1 &&
    parts.filter((part) => part.replace(/\D/g, "").length >= 6).length > 1
  )
    return null;
  const plus = /^[\s(]*\+/.test(cell);
  const digits = cell.replace(/\D/g, "");
  return digits ? `${plus ? "+" : ""}${digits}` : null;
};

/** Applies a column action to one non-empty value; null means it couldn't be converted. */
export const applyAction = (
  cell: string,
  action: ColumnAction,
  order: DateOrder,
): string | null => {
  switch (action) {
    case "keep":
      return cell;
    case "upper":
      return cell.toLocaleUpperCase();
    case "lower":
      return cell.toLocaleLowerCase();
    case "title":
      return titleCase(cell);
    case "sentence":
      return sentenceCase(cell);
    case "number": {
      const value = parseLooseNumber(cell);
      if (value === null) return null;
      // JavaScript keeps about 15 digits, so longer numbers only lose their commas and signs.
      const digits = cell.replace(/[^\d.]/g, "");
      return digits.replace(".", "").length > 15 && !/e/i.test(cell)
        ? `${value < 0 ? "-" : ""}${digits}`
        : String(value);
    }
    case "date": {
      const date = parseDateLoose(cell, order);
      // Without its zone, 22:30Z would become another moment.
      const zone = /\d[T ]\d{1,2}:.*?(Z|[+-]\d{2}:?\d{2})$/i.exec(cell)?.[1];
      return date && `${date}${zone ?? ""}`;
    }
    case "phone":
      return phoneDigits(cell);
  }
};

/** Escapes text for use inside a regular expression. */
const escapeRegExp = (text: string): string =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Builds the pattern for find and replace, or an error message. */
export const buildPattern = (replace: FindReplace): RegExp | string => {
  try {
    return new RegExp(
      replace.regex ? replace.find : escapeRegExp(replace.find),
      `g${replace.matchCase ? "" : "i"}u`,
    );
  } catch (error) {
    return error instanceof Error ? error.message : "Invalid pattern";
  }
};

const STEP_LABELS: Record<CellStep, string> = {
  invisible: "Invisible characters removed",
  quotes: "Curly quotes and dashes straightened",
  trim: "Spaces trimmed",
  collapse: "Repeated spaces collapsed",
};

const STEP_ORDER: CellStep[] = ["invisible", "quotes", "trim", "collapse"];
const STEP_FUNCTIONS: Record<CellStep, (cell: string) => string> = {
  invisible: fixInvisible,
  quotes: straightenQuotes,
  trim: (cell) => cell.trim(),
  collapse: collapseSpaces,
};

const REPORT_ORDER = [
  ...STEP_ORDER.map((step) => STEP_LABELS[step]),
  "Cells changed by find and replace",
  "Values converted in columns",
  "Empty rows removed",
  "Empty columns removed",
];

/** Cleans a table: cell-level fixes, find and replace, column conversions, then empty rows and columns. */
export const cleanTable = (
  input: Table,
  options: CleanOptions,
): CleanResult => {
  const counts = new Map<string, number>();
  /** Adds to a step's count. */
  const bump = (step: string, by = 1) =>
    counts.set(step, (counts.get(step) ?? 0) + by);
  const steps = STEP_ORDER.filter((step) => options.cellSteps[step]);

  /** Runs the enabled cell-level steps on one cell, counting changes. */
  const cellFix = (cell: string): string => {
    let value = cell;
    for (const step of steps) {
      const next = STEP_FUNCTIONS[step](value);
      if (next !== value) bump(STEP_LABELS[step]);
      value = next;
    }
    return value;
  };

  let headers = input.headers.map(cellFix);
  let rows = input.rows.map((row) => row.map(cellFix));

  let replaceError: string | undefined;
  if (options.replace && options.replace.find !== "") {
    const pattern = buildPattern(options.replace);
    if (typeof pattern === "string") {
      replaceError = pattern;
    } else {
      const { column, replace, regex } = options.replace;
      rows = rows.map((row) =>
        row.map((cell, index) => {
          if (column !== -1 && column !== index) return cell;
          const next = regex
            ? cell.replace(pattern, replace)
            : cell.replace(pattern, () => replace);
          if (next !== cell) bump("Cells changed by find and replace");
          return next;
        }),
      );
    }
  }

  const failures = new Map<number, Unconverted>();
  if (options.columnActions.some((action) => action !== "keep")) {
    rows = rows.map((row) =>
      row.map((cell, index) => {
        const action = options.columnActions[index] ?? "keep";
        if (action === "keep" || cell.trim() === "") return cell;
        const converting =
          action === "number" || action === "date" || action === "phone";
        const next = applyAction(
          converting ? cell.trim() : cell,
          action,
          options.dateOrder,
        );
        if (next === null) {
          const entry = failures.get(index) ?? {
            column: index,
            count: 0,
            examples: [],
          };
          entry.count += 1;
          if (entry.examples.length < 3 && !entry.examples.includes(cell))
            entry.examples.push(cell);
          failures.set(index, entry);
          return cell;
        }
        if (next !== cell) bump("Values converted in columns");
        return next;
      }),
    );
  }

  if (options.removeEmptyRows) {
    const before = rows.length;
    rows = rows.filter((row) => row.some((cell) => cell.trim() !== ""));
    if (rows.length < before) bump("Empty rows removed", before - rows.length);
  }

  if (options.removeEmptyColumns && rows.length) {
    const keep = headers.map((_, index) =>
      rows.some((row) => (row[index] ?? "").trim() !== ""),
    );
    const removed = keep.filter((entry) => !entry).length;
    if (removed) {
      bump("Empty columns removed", removed);
      headers = headers.filter((_, index) => keep[index]);
      rows = rows.map((row) => row.filter((_, index) => keep[index]));
    }
  }

  return {
    table: { headers, rows },
    changes: REPORT_ORDER.filter((step) => counts.has(step)).map((step) => ({
      step,
      count: counts.get(step) ?? 0,
    })),
    unconverted: [...failures.values()].sort((a, b) => a.column - b.column),
    replaceError,
  };
};
