import { suggestFields } from "../_table/suggest";
import { compareCells, parseLooseNumber, type Table } from "../_table/table";

export type Aggregate =
  "count" | "sum" | "average" | "min" | "max" | "distinct";

/** One value to calculate; a count with no column counts rows. */
export type Measure = { column: number | null; aggregate: Aggregate };

export type PivotSort = "label" | "value-desc" | "value-asc";

export type PivotOptions = {
  rows: number[];
  /** Optional column whose values become columns, as in a cross-tab. */
  column: number | null;
  measures: Measure[];
  totals: boolean;
  sort: PivotSort;
};

export type PivotCell = string | number | null;

export type PivotResult =
  | {
      ok: true;
      headers: string[];
      /** Label cells first, then one number (or null) per value column. */
      rows: PivotCell[][];
      /** Number of label columns at the start of each row. */
      labels: number;
      groups: number;
      /** Filled cells that couldn't be read as numbers and were left out of sums and averages. */
      skipped: number;
    }
  | { ok: false; error: string };

export const AGGREGATE_LABELS: Record<Aggregate, string> = {
  count: "Count",
  sum: "Sum",
  average: "Average",
  min: "Min",
  max: "Max",
  distinct: "Distinct count",
};

const MAX_COLUMN_VALUES = 60;
const BLANK = "(blank)";

type Accumulator = {
  count: number;
  sum: number;
  numbers: number;
  min: number;
  max: number;
  distinct: Set<string>;
};

/** Starts an empty accumulator. */
const accumulator = (): Accumulator => ({
  count: 0,
  sum: 0,
  numbers: 0,
  min: Infinity,
  max: -Infinity,
  distinct: new Set(),
});

/** Names a measure for a header, e.g. "Sum of amount". */
export const measureLabel = (
  measure: Measure,
  headers: readonly string[],
): string =>
  measure.column === null
    ? "Count of rows"
    : `${AGGREGATE_LABELS[measure.aggregate]} of ${headers[measure.column] || `Column ${measure.column + 1}`}`;

/** Reads the final value from an accumulator. */
const finish = (
  acc: Accumulator | undefined,
  aggregate: Aggregate,
): number | null => {
  if (!acc) return aggregate === "count" || aggregate === "distinct" ? 0 : null;
  switch (aggregate) {
    case "count":
      return acc.count;
    case "distinct":
      return acc.distinct.size;
    case "sum":
      return acc.numbers ? acc.sum : null;
    case "average":
      return acc.numbers ? acc.sum / acc.numbers : null;
    case "min":
      return acc.numbers ? acc.min : null;
    case "max":
      return acc.numbers ? acc.max : null;
  }
};

/** Summarises a table by groups, like a spreadsheet pivot table. */
export const pivotTable = (
  table: Table,
  options: PivotOptions,
): PivotResult => {
  const { rows: rowFields, column, measures } = options;
  if (!measures.length)
    return { ok: false, error: "Add at least one value to calculate." };
  const label = (row: string[], index: number) =>
    (row[index] ?? "").trim() || BLANK;

  const columnValues: string[] = [];
  if (column !== null) {
    const seen = new Set(table.rows.map((row) => label(row, column)));
    if (seen.size > MAX_COLUMN_VALUES) {
      return {
        ok: false,
        error: `“${table.headers[column]}” has ${seen.size} different values, too many to use as columns. Choose a column with fewer values, or leave Columns empty.`,
      };
    }
    columnValues.push(...[...seen].sort(compareCells));
  }

  const groups = new Map<
    string,
    { labels: string[]; cells: Map<string, Accumulator[]> }
  >();
  const totalsByColumn = new Map<string, Accumulator[]>();
  let skipped = 0;
  /** Gets (or creates) the accumulators for one cell of the result. */
  const cellOf = (cells: Map<string, Accumulator[]>, key: string) => {
    let list = cells.get(key);
    if (!list) {
      list = measures.map(accumulator);
      cells.set(key, list);
    }
    return list;
  };

  for (const row of table.rows) {
    const labels = rowFields.map((index) => label(row, index));
    const groupKey = labels.join("\u0000");
    let group = groups.get(groupKey);
    if (!group) {
      group = { labels, cells: new Map() };
      groups.set(groupKey, group);
    }
    const columnKey = column === null ? "" : label(row, column);
    // Each row feeds its own cell, its group's total, its column's total and the grand total.
    const targets = [
      cellOf(group.cells, columnKey),
      cellOf(group.cells, "\u0001total"),
      cellOf(totalsByColumn, columnKey),
      cellOf(totalsByColumn, "\u0001total"),
    ];
    // Sum, average and the like may read the same cell: it still counts as one skipped cell.
    const unread = new Set<number | null>();
    measures.forEach((measure, index) => {
      const value =
        measure.column === null ? "row" : (row[measure.column] ?? "").trim();
      if (!value) return;
      const number =
        measure.aggregate === "count" || measure.aggregate === "distinct"
          ? null
          : parseLooseNumber(value);
      if (
        measure.aggregate !== "count" &&
        measure.aggregate !== "distinct" &&
        number === null
      ) {
        unread.add(measure.column);
        return;
      }
      for (const target of targets) {
        const acc = target[index];
        acc.count += 1;
        acc.distinct.add(value);
        if (number !== null) {
          acc.sum += number;
          acc.numbers += 1;
          acc.min = Math.min(acc.min, number);
          acc.max = Math.max(acc.max, number);
        }
      }
    });
    skipped += unread.size;
  }

  const columnKeys = column === null ? [""] : columnValues;
  const withTotal =
    options.totals && column !== null
      ? [...columnKeys, "\u0001total"]
      : columnKeys;
  const measureNames = measures.map((measure) =>
    measureLabel(measure, table.headers),
  );
  const headers = [
    ...(rowFields.length
      ? rowFields.map((index) => table.headers[index] || `Column ${index + 1}`)
      : [""]),
    ...withTotal.flatMap((key) => {
      const name = key === "\u0001total" ? "Total" : key;
      if (column === null) return measureNames;
      return measures.length > 1
        ? measureNames.map((measureName) => `${name} · ${measureName}`)
        : [name];
    }),
  ];

  /** Writes the values for one group (or for the totals row). */
  const valuesFor = (cells: Map<string, Accumulator[]>) =>
    withTotal.flatMap((key) =>
      measures.map((measure, index) =>
        finish(cells.get(key)?.[index], measure.aggregate),
      ),
    );

  let body: PivotCell[][] = [...groups.values()].map((group) => [
    ...(rowFields.length ? group.labels : ["All rows"]),
    ...valuesFor(group.cells),
  ]);
  const labels = Math.max(1, rowFields.length);
  if (options.sort === "label") {
    body.sort((a, b) => {
      for (let index = 0; index < labels; index += 1) {
        const order = compareCells(String(a[index]), String(b[index]));
        if (order) return order;
      }
      return 0;
    });
  } else {
    // Sort by the group's first total: the Total column with a cross-tab, otherwise the first value.
    const sortIndex =
      labels +
      (column !== null && options.totals
        ? columnKeys.length * measures.length
        : 0);
    const direction = options.sort === "value-desc" ? -1 : 1;
    body.sort(
      (a, b) =>
        direction *
        (((a[sortIndex] as number | null) ?? -Infinity) -
          ((b[sortIndex] as number | null) ?? -Infinity)),
    );
  }
  if (options.totals && rowFields.length) {
    body = [
      ...body,
      [
        "Total",
        ...Array.from({ length: labels - 1 }, () => ""),
        ...valuesFor(totalsByColumn),
      ],
    ];
  }
  return {
    ok: true,
    headers,
    rows: body,
    labels,
    groups: groups.size,
    skipped,
  };
};

/** Formats a pivot value for output: whole numbers as they are, others to two decimal places. */
export const formatPivotCell = (cell: PivotCell): string => {
  if (cell === null) return "";
  if (typeof cell === "string") return cell;
  return Number.isInteger(cell)
    ? String(cell)
    : String(Math.round(cell * 100) / 100);
};

/** Picks starting fields: group by a text column with a handful of values, and sum an amount-like column. */
export const suggestPivot = (
  table: Table,
): { rows: number[]; measures: Measure[] } => {
  const { label, value } = suggestFields(table);
  return {
    rows: label === null ? [] : [label],
    measures:
      value === null
        ? [{ column: null, aggregate: "count" }]
        : [{ column: value, aggregate: "sum" }],
  };
};
