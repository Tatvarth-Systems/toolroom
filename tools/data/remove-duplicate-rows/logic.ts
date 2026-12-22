export type DedupeOptions = {
  /** Columns that decide whether two rows match; empty means every column. */
  columns: readonly number[];
  ignoreCase: boolean;
  /** Ignores spaces at the ends and treats runs of spaces as one. */
  ignoreSpaces: boolean;
  keep: "first" | "last";
};

export type DedupeResult = {
  /** Indexes of the rows kept, in their original order. */
  kept: number[];
  /** Rows removed, each with the index of the row that was kept in its place. */
  removed: { index: number; keptIndex: number }[];
  /** Number of distinct rows that had at least one duplicate. */
  groups: number;
};

/** Builds the text that two rows must share to count as duplicates. */
export const rowKey = (
  row: readonly string[],
  options: Omit<DedupeOptions, "keep">,
): string => {
  const cells = options.columns.length
    ? options.columns.map((column) => row[column] ?? "")
    : row;
  return cells
    .map((cell) => {
      let value = options.ignoreSpaces
        ? cell.trim().replace(/\s+/g, " ")
        : cell;
      if (options.ignoreCase) value = value.toLocaleLowerCase();
      return value;
    })
    .join("\u0000");
};

/** Finds duplicate rows and decides which to keep; with "last", the latest copy wins but stays in its own position. */
export const findDuplicates = (
  rows: readonly (readonly string[])[],
  options: DedupeOptions,
): DedupeResult => {
  const winner = new Map<string, number>();
  const keys = rows.map((row) => rowKey(row, options));
  keys.forEach((key, index) => {
    if (options.keep === "last" || !winner.has(key)) winner.set(key, index);
  });
  const kept: number[] = [];
  const removed: DedupeResult["removed"] = [];
  const counted = new Set<string>();
  keys.forEach((key, index) => {
    const keptIndex = winner.get(key) ?? index;
    if (keptIndex === index) {
      kept.push(index);
    } else {
      removed.push({ index, keptIndex });
      counted.add(key);
    }
  });
  return { kept, removed, groups: counted.size };
};
