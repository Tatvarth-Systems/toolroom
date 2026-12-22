import { parseDateLoose, type DateOrder } from "../_table/dates";
import { parseLooseNumber, type Table } from "../_table/table";

export type ProfileType =
  "number" | "mostly-numbers" | "date" | "boolean" | "text" | "empty";

export type NumberSummary = {
  count: number;
  min: number;
  max: number;
  sum: number;
  mean: number;
  median: number;
  q1: number;
  q3: number;
  /** Sample standard deviation; 0 for a single value. */
  stdDev: number;
  /** Values outside 1.5 × the interquartile range. */
  outliers: number;
  /** Equal-width bins from min to max. */
  histogram: { from: number; to: number; count: number }[];
};

export type ColumnProfile = {
  name: string;
  type: ProfileType;
  filled: number;
  empty: number;
  unique: number;
  numbers?: NumberSummary;
  dates?: { min: string; max: string; count: number };
  /** Most common values, most frequent first. */
  top: { value: string; count: number }[];
  shortest: number;
  longest: number;
  /** Plain-English observations, such as "Every value is unique". */
  notes: string[];
};

export type TableProfile = {
  rows: number;
  columns: number;
  emptyCells: number;
  duplicateRows: number;
  profiles: ColumnProfile[];
};

const TOP_COUNT = 10;
const BINS = 10;
const BOOLEAN = /^(true|false|yes|no|y|n)$/i;

/** Returns the value at a fraction of a sorted list, interpolating between neighbours. */
export const quantile = (
  sorted: readonly number[],
  fraction: number,
): number => {
  if (!sorted.length) return Number.NaN;
  const position = (sorted.length - 1) * fraction;
  const below = Math.floor(position);
  const above = Math.ceil(position);
  return sorted[below] + (sorted[above] - sorted[below]) * (position - below);
};

/** Summarises a list of numbers: range, centre, spread, outliers and a histogram. */
export const summarizeNumbers = (
  values: readonly number[],
): NumberSummary | undefined => {
  if (!values.length) return undefined;
  const sorted = [...values].sort((a, b) => a - b);
  const sum = sorted.reduce((total, value) => total + value, 0);
  const mean = sum / sorted.length;
  const variance =
    sorted.length > 1
      ? sorted.reduce((total, value) => total + (value - mean) ** 2, 0) /
        (sorted.length - 1)
      : 0;
  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);
  const spread = q3 - q1;
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const width = (max - min) / BINS;
  const histogram =
    width === 0
      ? [{ from: min, to: max, count: sorted.length }]
      : Array.from({ length: BINS }, (_, index) => ({
          from: min + width * index,
          to: min + width * (index + 1),
          count: 0,
        }));
  if (width !== 0) {
    for (const value of sorted)
      histogram[Math.min(BINS - 1, Math.floor((value - min) / width))].count +=
        1;
  }
  return {
    count: sorted.length,
    min,
    max,
    sum,
    mean,
    median: quantile(sorted, 0.5),
    q1,
    q3,
    stdDev: Math.sqrt(variance),
    outliers: sorted.filter(
      (value) => value < q1 - 1.5 * spread || value > q3 + 1.5 * spread,
    ).length,
    histogram,
  };
};

/** Profiles one column: its type, how full and varied it is, its range, and anything worth noticing. */
export const profileColumn = (
  name: string,
  values: readonly string[],
  dateOrder: DateOrder = "dmy",
): ColumnProfile => {
  const counts = new Map<string, number>();
  const numbers: number[] = [];
  const dates: string[] = [];
  const notNumbers = new Map<string, number>();
  let empty = 0;
  let booleans = 0;
  let padded = 0;
  let leadingZeros = 0;
  let shortest = Infinity;
  let longest = 0;

  for (const raw of values) {
    const value = raw.trim();
    if (!value) {
      empty += 1;
      continue;
    }
    if (value !== raw) padded += 1;
    counts.set(value, (counts.get(value) ?? 0) + 1);
    shortest = Math.min(shortest, value.length);
    longest = Math.max(longest, value.length);
    if (/^0\d+$/.test(value)) leadingZeros += 1;
    if (BOOLEAN.test(value)) booleans += 1;
    const number = parseLooseNumber(value);
    if (number !== null) numbers.push(number);
    else notNumbers.set(value, (notNumbers.get(value) ?? 0) + 1);
    const date = parseDateLoose(value, dateOrder);
    if (date) dates.push(date);
  }

  const filled = values.length - empty;
  let type: ProfileType = "text";
  if (!filled) type = "empty";
  else if (leadingZeros) type = "text";
  else if (numbers.length === filled) type = "number";
  else if (dates.length === filled) type = "date";
  else if (booleans === filled) type = "boolean";
  else if (numbers.length >= filled * 0.8) type = "mostly-numbers";

  const numeric = type === "number" || type === "mostly-numbers";
  const sortedDates = type === "date" ? [...dates].sort() : [];
  const notes: string[] = [];
  const unique = counts.size;
  if (filled && unique === filled && filled > 1)
    notes.push("Every value is unique, so this could be an ID or key.");
  if (filled && unique === 1)
    notes.push(
      `Every filled row has the same value, “${[...counts.keys()][0]}”.`,
    );
  if (unique > 1 && unique <= 12 && filled >= unique * 2 && !numeric) {
    notes.push(
      `Only ${unique} distinct values, so it works as a category for pivots and charts.`,
    );
  }
  if (empty && filled)
    notes.push(
      `${empty} empty ${empty === 1 ? "cell" : "cells"} (${Math.round((empty / values.length) * 100)}% of rows).`,
    );
  if (type === "mostly-numbers") {
    const examples = [...notNumbers.keys()]
      .slice(0, 3)
      .map((value) => `“${value}”`)
      .join(", ");
    const others = filled - numbers.length;
    notes.push(
      `${others} ${others === 1 ? "value isn't a number" : "values aren't numbers"}, such as ${examples}.`,
    );
  }
  if (leadingZeros)
    notes.push(
      `${leadingZeros} values start with 0, so keep this column as text or spreadsheets drop the zeros.`,
    );
  if (padded) notes.push(`${padded} values have spaces at the start or end.`);
  const summary = numeric ? summarizeNumbers(numbers) : undefined;
  if (summary?.outliers) {
    notes.push(
      `${summary.outliers} ${summary.outliers === 1 ? "value is" : "values are"} far from the rest (outside 1.5 × the interquartile range).`,
    );
  }

  return {
    name,
    type,
    filled,
    empty,
    unique,
    numbers: summary,
    dates: sortedDates.length
      ? {
          min: sortedDates[0],
          max: sortedDates[sortedDates.length - 1],
          count: sortedDates.length,
        }
      : undefined,
    top: [...counts]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, TOP_COUNT)
      .map(([value, count]) => ({ value, count })),
    shortest: shortest === Infinity ? 0 : shortest,
    longest,
    notes,
  };
};

/** Profiles every column of a table, plus totals for the whole file. */
export const profileTable = (
  table: Table,
  dateOrder: DateOrder = "dmy",
): TableProfile => {
  const seen = new Set<string>();
  let duplicateRows = 0;
  let emptyCells = 0;
  for (const row of table.rows) {
    const key = row.join("\u0000");
    if (seen.has(key)) duplicateRows += 1;
    seen.add(key);
    for (let index = 0; index < table.headers.length; index += 1)
      if (!(row[index] ?? "").trim()) emptyCells += 1;
  }
  return {
    rows: table.rows.length,
    columns: table.headers.length,
    emptyCells,
    duplicateRows,
    profiles: table.headers.map((name, index) =>
      profileColumn(
        name,
        table.rows.map((row) => row[index] ?? ""),
        dateOrder,
      ),
    ),
  };
};

/** Writes the profile as rows for a CSV download, one row per column. */
export const profileRows = (profile: TableProfile): string[][] => [
  [
    "Column",
    "Type",
    "Filled",
    "Empty",
    "Distinct",
    "Min",
    "Max",
    "Mean",
    "Median",
    "Std dev",
    "Sum",
    "Top value",
    "Notes",
  ],
  ...profile.profiles.map((column) => {
    const numbers = column.numbers;
    /** Rounds a number for the report. */
    const round = (value: number | undefined) =>
      value === undefined ? "" : String(Math.round(value * 100) / 100);
    return [
      column.name,
      column.type,
      String(column.filled),
      String(column.empty),
      String(column.unique),
      numbers ? round(numbers.min) : (column.dates?.min ?? ""),
      numbers ? round(numbers.max) : (column.dates?.max ?? ""),
      round(numbers?.mean),
      round(numbers?.median),
      round(numbers?.stdDev),
      round(numbers?.sum),
      column.top[0] ? `${column.top[0].value} (${column.top[0].count})` : "",
      column.notes.join(" "),
    ];
  }),
];
