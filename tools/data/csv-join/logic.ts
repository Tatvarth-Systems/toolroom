import type { Table } from "../_table/table";

export type JoinKind = "left" | "inner" | "full" | "left-only" | "right-only";

export type JoinOptions = {
  leftKey: number;
  rightKey: number;
  kind: JoinKind;
  ignoreCase: boolean;
  /** Columns of the second file to add; null adds all but its key. */
  rightColumns: number[] | null;
  /** "first" behaves like VLOOKUP; "all" repeats a row for every match, like SQL, and always applies to a full join. */
  matches: "first" | "all";
  /** Add a column saying whether each row found a match. */
  flag: boolean;
  /** Short name for the second file, used when a column name appears in both. */
  rightName: string;
};

export type JoinStats = {
  matched: number;
  leftUnmatched: number;
  rightUnmatched: number;
  /** Keys that appear more than once in the second file. */
  duplicateKeys: number;
};

export type JoinResult = {
  headers: string[];
  rows: string[][];
  stats: JoinStats;
};

/** Normalises a key so " ASHA@x.com " and "asha@x.com" can match when asked. */
const keyOf = (cell: string | undefined, ignoreCase: boolean): string => {
  const trimmed = (cell ?? "").trim().replace(/\s+/g, " ");
  return ignoreCase ? trimmed.toLocaleLowerCase() : trimmed;
};

/** Joins two tables on one key column each, like VLOOKUP or a SQL join. */
export const joinTables = (
  left: Table,
  right: Table,
  options: JoinOptions,
): JoinResult => {
  const { leftKey, rightKey, ignoreCase } = options;
  const index = new Map<string, number[]>();
  right.rows.forEach((row, position) => {
    const key = keyOf(row[rightKey], ignoreCase);
    if (!key) return;
    index.set(key, [...(index.get(key) ?? []), position]);
  });
  const duplicateKeys = [...index.values()].filter(
    (positions) => positions.length > 1,
  ).length;

  const rightColumns = (
    options.rightColumns ?? right.headers.map((_, column) => column)
  ).filter((column) => options.rightColumns !== null || column !== rightKey);
  const taken = new Set(left.headers.map((header) => header.toLowerCase()));
  const rightHeaders = rightColumns.map((column) => {
    const name = right.headers[column] || `Column ${column + 1}`;
    return taken.has(name.toLowerCase())
      ? `${name} (${options.rightName})`
      : name;
  });
  const flagHeader = `Found in ${options.rightName}`;

  const usedRight = new Set<number>();
  const rows: string[][] = [];
  let matched = 0;
  let leftUnmatched = 0;
  /** Pads a row to a width so every output row has the same number of cells. */
  const pad = (row: string[], width: number) =>
    Array.from({ length: width }, (_, column) => row[column] ?? "");

  if (options.kind === "right-only") {
    const leftKeys = new Set(
      left.rows.map((row) => keyOf(row[leftKey], ignoreCase)).filter(Boolean),
    );
    const unmatched = right.rows.filter(
      (row) => !leftKeys.has(keyOf(row[rightKey], ignoreCase)),
    );
    return {
      headers: right.headers,
      rows: unmatched.map((row) => pad(row, right.headers.length)),
      stats: {
        matched: right.rows.length - unmatched.length,
        leftUnmatched: 0,
        rightUnmatched: unmatched.length,
        duplicateKeys,
      },
    };
  }

  for (const row of left.rows) {
    const leftRow = pad(row, left.headers.length);
    const key = keyOf(row[leftKey], ignoreCase);
    const found = key ? (index.get(key) ?? []) : [];
    if (found.length) matched += 1;
    else leftUnmatched += 1;
    for (const position of found) usedRight.add(position);
    if (options.kind === "left-only") {
      if (!found.length) rows.push(leftRow);
      continue;
    }
    if (!found.length) {
      if (options.kind !== "inner") {
        rows.push([
          ...leftRow,
          ...rightColumns.map(() => ""),
          ...(options.flag ? ["no"] : []),
        ]);
      }
      continue;
    }
    // A full join promises every row of both files, so it never stops at the first match.
    for (const position of options.matches === "first" &&
    options.kind !== "full"
      ? found.slice(0, 1)
      : found) {
      const rightRow = right.rows[position];
      rows.push([
        ...leftRow,
        ...rightColumns.map((column) => rightRow[column] ?? ""),
        ...(options.flag ? ["yes"] : []),
      ]);
    }
  }

  const rightUnmatchedRows = right.rows.filter(
    (_, position) => !usedRight.has(position),
  );
  if (options.kind === "full") {
    // Rows only in the second file keep their key in the first file's key column.
    for (const rightRow of rightUnmatchedRows) {
      const leftRow = left.headers.map((_, column) =>
        column === leftKey ? (rightRow[rightKey] ?? "") : "",
      );
      rows.push([
        ...leftRow,
        ...rightColumns.map((column) => rightRow[column] ?? ""),
        ...(options.flag ? ["only here"] : []),
      ]);
    }
  }

  return {
    headers:
      options.kind === "left-only"
        ? left.headers
        : [
            ...left.headers,
            ...rightHeaders,
            ...(options.flag ? [flagHeader] : []),
          ],
    rows,
    stats: {
      matched,
      leftUnmatched,
      rightUnmatched: rightUnmatchedRows.length,
      duplicateKeys,
    },
  };
};

/** Guesses the key columns: a header the two files share, preferring names like id or email. */
export const suggestKeys = (
  left: readonly string[],
  right: readonly string[],
): { leftKey: number; rightKey: number } => {
  const normal = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
  const preferred =
    /^(id|.*id|.*code|email|.*email|sku|.*number|.*no|phone|mobile)$/;
  const pairs: { leftKey: number; rightKey: number; score: number }[] = [];
  left.forEach((leftName, leftKey) => {
    right.forEach((rightName, rightKey) => {
      const a = normal(leftName);
      const b = normal(rightName);
      if (!a || !b) return;
      // An exact name match counts most; "customer_id" against "id" also counts.
      const score = a === b ? 3 : a.endsWith(b) || b.endsWith(a) ? 1 : 0;
      if (score)
        pairs.push({
          leftKey,
          rightKey,
          score: score + (preferred.test(a) || preferred.test(b) ? 2 : 0),
        });
    });
  });
  pairs.sort((x, y) => y.score - x.score || x.leftKey - y.leftKey);
  return pairs[0]
    ? { leftKey: pairs[0].leftKey, rightKey: pairs[0].rightKey }
    : { leftKey: 0, rightKey: 0 };
};
