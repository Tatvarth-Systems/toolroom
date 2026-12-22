import { parseLooseNumber, type Table } from "../_table/table";

export type CompareOptions = {
  /** Name of the column that identifies rows; null compares row by row. */
  key: string | null;
  ignoreCase: boolean;
  /** Treat "  Pune " and "Pune" as the same. */
  trimSpaces: boolean;
  /** Treat 2450, 2,450 and 2450.00 as the same. */
  numbersByValue: boolean;
  /** Column names to leave out of the comparison. */
  ignore: string[];
};

export type CellChange = { column: string; before: string; after: string };

export type CompareResult =
  | {
      ok: true;
      /** Columns in both files, in the new file's order. */
      columns: string[];
      addedColumns: string[];
      removedColumns: string[];
      added: { key: string; row: Record<string, string> }[];
      removed: { key: string; row: Record<string, string> }[];
      changed: {
        key: string;
        row: Record<string, string>;
        cells: CellChange[];
      }[];
      unchanged: number;
      /** Rows skipped because their key appeared earlier in the same file. */
      duplicates: { before: number; after: number };
    }
  | { ok: false; error: string };

/** Lower-cases and trims a header so "Amount " and "amount" line up. */
const headerKey = (name: string) => name.trim().toLowerCase();

/** Turns each row into a map of column name to value. */
const records = (table: Table) =>
  table.rows.map(
    (row) =>
      Object.fromEntries(
        table.headers.map((header, index) => [header.trim(), row[index] ?? ""]),
      ) as Record<string, string>,
  );

/** Returns a comparison function for cell values under the chosen options. */
export const valueComparer = (
  options: Pick<CompareOptions, "ignoreCase" | "trimSpaces" | "numbersByValue">,
) => {
  /** Normalises a value before comparing. */
  const normal = (value: string) => {
    let text = options.trimSpaces ? value.trim().replace(/\s+/g, " ") : value;
    if (options.ignoreCase) text = text.toLocaleLowerCase();
    return text;
  };
  return (a: string, b: string): boolean => {
    if (normal(a) === normal(b)) return true;
    if (!options.numbersByValue) return false;
    const x = parseLooseNumber(a);
    const y = parseLooseNumber(b);
    return x !== null && y !== null && Math.abs(x - y) < 1e-9;
  };
};

/** Compares two versions of a table and lists added, removed and changed rows. */
export const compareTables = (
  before: Table,
  after: Table,
  options: CompareOptions,
): CompareResult => {
  const beforeNames = new Map(
    before.headers.map((header) => [headerKey(header), header.trim()]),
  );
  const afterNames = new Map(
    after.headers.map((header) => [headerKey(header), header.trim()]),
  );
  const ignored = new Set(options.ignore.map(headerKey));
  const columns = after.headers
    .map((header) => header.trim())
    .filter((header) => beforeNames.has(headerKey(header)));
  const addedColumns = after.headers
    .map((header) => header.trim())
    .filter((header) => !beforeNames.has(headerKey(header)));
  const removedColumns = before.headers
    .map((header) => header.trim())
    .filter((header) => !afterNames.has(headerKey(header)));
  const equal = valueComparer(options);
  const compared = columns.filter((column) => !ignored.has(headerKey(column)));

  const oldRows = records(before);
  const newRows = records(after);
  /** Reads a value from an old-file record by the new file's column name. */
  const oldValue = (row: Record<string, string>, column: string) =>
    row[beforeNames.get(headerKey(column)) ?? column] ?? "";

  let keyed: {
    old: Map<string, Record<string, string>>;
    new: Map<string, Record<string, string>>;
    order: string[];
  };
  const duplicates = { before: 0, after: 0 };
  if (options.key !== null) {
    const oldKey = beforeNames.get(headerKey(options.key));
    const newKey = afterNames.get(headerKey(options.key));
    if (!oldKey || !newKey)
      return {
        ok: false,
        error: `Both files need a “${options.key}” column to match rows by it.`,
      };
    const normalKey = (value: string) =>
      options.ignoreCase ? value.trim().toLocaleLowerCase() : value.trim();
    /** Indexes rows by key, keeping the first row for each key. */
    const index = (
      rows: Record<string, string>[],
      column: string,
      side: "before" | "after",
    ) => {
      const map = new Map<string, Record<string, string>>();
      for (const row of rows) {
        const key = normalKey(row[column] ?? "");
        if (map.has(key)) duplicates[side] += 1;
        else map.set(key, row);
      }
      return map;
    };
    const oldMap = index(oldRows, oldKey, "before");
    const newMap = index(newRows, newKey, "after");
    keyed = {
      old: oldMap,
      new: newMap,
      order: [...new Set([...newMap.keys(), ...oldMap.keys()])],
    };
  } else {
    const length = Math.max(oldRows.length, newRows.length);
    const order = Array.from({ length }, (_, index) => `Row ${index + 1}`);
    keyed = {
      old: new Map(oldRows.map((row, index) => [order[index], row])),
      new: new Map(newRows.map((row, index) => [order[index], row])),
      order,
    };
  }

  const result = { added: [], removed: [], changed: [], unchanged: 0 } as Pick<
    Extract<CompareResult, { ok: true }>,
    "added" | "removed" | "changed" | "unchanged"
  >;
  for (const id of keyed.order) {
    const oldRow = keyed.old.get(id);
    const newRow = keyed.new.get(id);
    const label =
      options.key !== null
        ? (
            (newRow ?? oldRow)?.[
              afterNames.get(headerKey(options.key)) ?? ""
            ] ??
            oldRow?.[beforeNames.get(headerKey(options.key)) ?? ""] ??
            id
          ).trim()
        : id;
    if (!oldRow && newRow) result.added.push({ key: label, row: newRow });
    else if (oldRow && !newRow)
      result.removed.push({ key: label, row: oldRow });
    else if (oldRow && newRow) {
      const cells = compared
        .filter(
          (column) => !equal(oldValue(oldRow, column), newRow[column] ?? ""),
        )
        .map((column) => ({
          column,
          before: oldValue(oldRow, column),
          after: newRow[column] ?? "",
        }));
      if (cells.length) result.changed.push({ key: label, row: newRow, cells });
      else result.unchanged += 1;
    }
  }
  return {
    ok: true,
    columns,
    addedColumns,
    removedColumns,
    ...result,
    duplicates,
  };
};

/** Writes the differences as CSV rows: "wide" marks each row of the new file, "long" lists one change per line. */
export const changeRows = (
  result: Extract<CompareResult, { ok: true }>,
  layout: "wide" | "long",
): string[][] => {
  if (layout === "long") {
    return [
      ["Change", "Row", "Column", "Before", "After"],
      ...result.changed.flatMap((change) =>
        change.cells.map((cell) => [
          "changed",
          change.key,
          cell.column,
          cell.before,
          cell.after,
        ]),
      ),
      ...result.added.map((entry) => ["added", entry.key, "", "", ""]),
      ...result.removed.map((entry) => ["removed", entry.key, "", "", ""]),
    ];
  }
  const columns = [...result.columns, ...result.addedColumns];
  return [
    ["Change", ...columns],
    ...result.changed.map((change) => {
      const cells = new Map(change.cells.map((cell) => [cell.column, cell]));
      return [
        "changed",
        ...columns.map((column) => {
          const cell = cells.get(column);
          return cell
            ? `${cell.before} → ${cell.after}`
            : (change.row[column] ?? "");
        }),
      ];
    }),
    ...result.added.map((entry) => [
      "added",
      ...columns.map((column) => entry.row[column] ?? ""),
    ]),
    ...result.removed.map((entry) => [
      "removed",
      ...columns.map((column) => entry.row[column] ?? ""),
    ]),
  ];
};

/** Suggests a key: a column in both files whose values are filled and unique in each, preferring ID-like names. */
export const suggestCompareKey = (
  before: Table,
  after: Table,
): string | null => {
  const afterHeaders = new Map(
    after.headers.map((header, index) => [headerKey(header), index]),
  );
  const candidates = before.headers
    .map((header, index) => ({
      header: header.trim(),
      index,
      other: afterHeaders.get(headerKey(header)),
    }))
    .filter(
      (entry): entry is { header: string; index: number; other: number } =>
        entry.other !== undefined && entry.header !== "",
    );
  /** True when a column's values are all filled and all different. */
  const unique = (table: Table, index: number) => {
    const values = table.rows.map((row) => (row[index] ?? "").trim());
    return values.every(Boolean) && new Set(values).size === values.length;
  };
  const usable = candidates.filter(
    (entry) => unique(before, entry.index) && unique(after, entry.other),
  );
  const preferred = usable.find((entry) =>
    /(^|[_\s-])(id|code|sku|email|no|number)$|^id/i.test(entry.header),
  );
  return (preferred ?? usable[0])?.header ?? null;
};
