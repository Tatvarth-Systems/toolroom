import {
  inferColumnType,
  parseLooseNumber,
  type ColumnType,
  type Table,
} from "../_table/table";

/** Returns the positions of rows that contain the query, in one column or any column (-1), ignoring case. */
export const filterRows = (
  table: Table,
  query: string,
  column: number,
): number[] => {
  const needle = query.trim().toLocaleLowerCase();
  const all = table.rows.map((_, index) => index);
  if (!needle) return all;
  return all.filter((index) => {
    const row = table.rows[index];
    const cells = column < 0 ? row : [row[column] ?? ""];
    return cells.some((cell) => cell.toLocaleLowerCase().includes(needle));
  });
};

export type ColumnStats = {
  type: ColumnType;
  filled: number;
  empty: number;
  unique: number;
  /** Present when at least one cell reads as a number. */
  numbers?: {
    count: number;
    min: number;
    max: number;
    sum: number;
    mean: number;
  };
  /** The most common values with how often they appear, most frequent first. */
  top: { value: string; count: number }[];
  shortest: number;
  longest: number;
};

/** Summarises one column: how full it is, how varied, and its numeric range when it holds numbers. */
export const columnStats = (
  values: readonly string[],
  topCount = 5,
): ColumnStats => {
  const counts = new Map<string, number>();
  let empty = 0;
  let shortest = Infinity;
  let longest = 0;
  const numbers: number[] = [];
  for (const raw of values) {
    const value = raw.trim();
    if (!value) {
      empty += 1;
      continue;
    }
    counts.set(value, (counts.get(value) ?? 0) + 1);
    shortest = Math.min(shortest, value.length);
    longest = Math.max(longest, value.length);
    const number = parseLooseNumber(value);
    if (number !== null) numbers.push(number);
  }
  const top = [...counts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, topCount)
    .map(([value, count]) => ({ value, count }));
  const sum = numbers.reduce((total, number) => total + number, 0);
  return {
    type: inferColumnType(values),
    filled: values.length - empty,
    empty,
    unique: counts.size,
    numbers:
      numbers.length > 0
        ? {
            count: numbers.length,
            min: numbers.reduce(
              (low, number) => Math.min(low, number),
              Infinity,
            ),
            max: numbers.reduce(
              (high, number) => Math.max(high, number),
              -Infinity,
            ),
            sum,
            mean: sum / numbers.length,
          }
        : undefined,
    top,
    shortest: shortest === Infinity ? 0 : shortest,
    longest,
  };
};
