import type { Table } from "../_table/table";

export type SplitMethod = "separator" | "positions" | "name";

export type SplitOptions = {
  column: number;
  method: SplitMethod;
  /** Text (or pattern, with regex) to split on. */
  separator: string;
  regex: boolean;
  /** Split on every separator, or only the first or last one. */
  limit: "all" | "first" | "last";
  /** Character positions to cut at, e.g. [2, 4] turns "ABCDEF" into "AB", "CD", "EF". */
  positions: readonly number[];
  trim: boolean;
  keepOriginal: boolean;
};

export type SplitResult = { table: Table; added: number; error?: string };

const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const TITLES =
  /^(?:mr|mrs|ms|miss|mx|dr|prof|shri|sri|smt|kumari|km|sh|adv|er|ca|capt|col|late)\.?$/i;

/** Escapes text for use inside a regular expression. */
const escapeRegExp = (text: string): string =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Splits one value on a separator: everywhere, or only at its first or last occurrence. */
export const splitOn = (
  value: string,
  pattern: RegExp,
  limit: SplitOptions["limit"],
): string[] => {
  if (limit === "all") {
    // split() also returns what the pattern's own groups caught, which isn't part of the data.
    const groups =
      (new RegExp(`${pattern.source}|`, "u").exec("")?.length ?? 1) - 1;
    return value
      .split(pattern)
      .filter((_, index) => index % (groups + 1) === 0);
  }
  const matches = [
    ...value.matchAll(
      new RegExp(
        pattern.source,
        pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`,
      ),
    ),
  ];
  const match = limit === "first" ? matches[0] : matches.at(-1);
  if (!match || match.index === undefined) return [value];
  return [
    value.slice(0, match.index),
    value.slice(match.index + match[0].length),
  ];
};

/** Cuts a value at character positions, counting letters with accents or emoji as one. */
export const splitAt = (
  value: string,
  positions: readonly number[],
): string[] => {
  const chars = [...segmenter.segment(value)].map((part) => part.segment);
  const cuts = [...new Set(positions.filter((position) => position > 0))].sort(
    (a, b) => a - b,
  );
  const parts: string[] = [];
  let start = 0;
  for (const cut of cuts) {
    parts.push(chars.slice(start, cut).join(""));
    start = cut;
  }
  parts.push(chars.slice(start).join(""));
  return parts;
};

/** Splits a person's name into title, first, middle and last name, e.g. "Dr. Asha K. Rao". */
export const splitName = (value: string): [string, string, string, string] => {
  const words = value.trim().split(/\s+/).filter(Boolean);
  const titles: string[] = [];
  while (words.length > 1 && TITLES.test(words[0]))
    titles.push(words.shift() ?? "");
  if (words.length === 0) return [titles.join(" "), "", "", ""];
  if (words.length === 1) return [titles.join(" "), words[0], "", ""];
  return [
    titles.join(" "),
    words[0],
    words.slice(1, -1).join(" "),
    words[words.length - 1],
  ];
};

/** Reads positions typed as "2, 4, 10". */
export const parsePositions = (text: string): number[] =>
  text
    .split(/[\s,;]+/)
    .map(Number)
    .filter((value) => Number.isInteger(value) && value > 0);

/** Splits one column into several, placed where it was (or after it, when the original is kept). */
export const splitColumn = (
  table: Table,
  options: SplitOptions,
): SplitResult => {
  const { column } = options;
  if (column < 0 || column >= table.headers.length) return { table, added: 0 };

  let pattern: RegExp | null = null;
  if (options.method === "separator") {
    if (options.separator === "") return { table, added: 0 };
    try {
      pattern = new RegExp(
        options.regex ? options.separator : escapeRegExp(options.separator),
        "gu",
      );
    } catch (error) {
      return {
        table,
        added: 0,
        error: error instanceof Error ? error.message : "Invalid pattern",
      };
    }
  }

  /** Splits one cell with the chosen method. */
  const split = (value: string): string[] => {
    if (options.method === "name") return splitName(value);
    const parts =
      options.method === "positions"
        ? splitAt(value, options.positions)
        : splitOn(value, pattern as RegExp, options.limit);
    return options.trim ? parts.map((part) => part.trim()) : parts;
  };

  const pieces = table.rows.map((row) => split(row[column] ?? ""));
  let names: string[];
  let keepParts: number[];
  if (options.method === "name") {
    names = ["Title", "First name", "Middle name", "Last name"];
    // Title and middle name only appear when some row has one.
    keepParts = [0, 1, 2, 3].filter(
      (part) =>
        part === 1 || part === 3 || pieces.some((cells) => cells[part] !== ""),
    );
  } else {
    const count = pieces.reduce(
      (most, cells) => Math.max(most, cells.length),
      1,
    );
    const base = table.headers[column] || `Column ${column + 1}`;
    names = Array.from({ length: count }, (_, index) => `${base} ${index + 1}`);
    keepParts = names.map((_, index) => index);
  }

  const before = options.keepOriginal ? column + 1 : column;
  const headers = [
    ...table.headers.slice(0, before),
    ...keepParts.map((part) => names[part]),
    ...table.headers.slice(column + 1),
  ];
  const rows = table.rows.map((row, index) => [
    ...row.slice(0, before),
    ...keepParts.map((part) => pieces[index][part] ?? ""),
    ...row.slice(column + 1),
  ]);
  return {
    table: { headers, rows },
    added: keepParts.length - (options.keepOriginal ? 0 : 1),
  };
};
