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

/** Names the currency a cell is written in, so ₹500 and $500 don't count as equal. */
const currencyOf = (text: string): string | undefined => {
  const sign = /₹|\brs\b|\binr\b|€|\beur\b|£|\bgbp\b|\$|\busd\b|\baed\b/i
    .exec(text)?.[0]
    .toLowerCase();
  const names: Record<string, string> = {
    rs: "₹",
    inr: "₹",
    eur: "€",
    gbp: "£",
    usd: "$",
  };
  return sign && (names[sign] ?? sign);
};

/** Keeps a number's digits without grouping or zeros at the end of its fraction. */
const digitsOf = (text: string): string =>
  text
    .replace(/[^\d.]/g, "")
    .replace(/(\.\d*?)0+$/, "$1")
    .replace(/\.$/, "");

/** Returns whether two cells hold the same amount; numbers too long for a computer's arithmetic are compared digit by digit. */
const sameAmount = (a: string, b: string): boolean => {
  const x = parseLooseNumber(a);
  const y = parseLooseNumber(b);
  if (x === null || y === null || x !== y) return false;
  const [one, two] = [currencyOf(a), currencyOf(b)];
  if (one && two && one !== two) return false;
  const [p, q] = [digitsOf(a), digitsOf(b)];
  return Math.max(p.length, q.length) <= 15 || p === q || /e/i.test(a + b);
};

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
    return sameAmount(a, b);
  };
};

/** Pairs the new file's columns with the old file's: the same name first, then the same name in other capitals. */
const pairHeaders = (
  before: readonly string[],
  after: readonly string[],
): Map<string, string> => {
  const left = new Set(before.map((header) => header.trim()));
  const pairs = new Map<string, string>();
  const names = after.map((header) => header.trim());
  for (const name of names) if (left.delete(name)) pairs.set(name, name);
  for (const name of names) {
    if (pairs.has(name)) continue;
    const match = [...left].find((old) => headerKey(old) === headerKey(name));
    if (match === undefined) continue;
    left.delete(match);
    pairs.set(name, match);
  }
  return pairs;
};

/** Compares two versions of a table and lists added, removed and changed rows. */
export const compareTables = (
  before: Table,
  after: Table,
  options: CompareOptions,
): CompareResult => {
  const oldNames = pairHeaders(before.headers, after.headers);
  const ignored = new Set(options.ignore.map(headerKey));
  const columns = after.headers
    .map((header) => header.trim())
    .filter((header) => oldNames.has(header));
  const addedColumns = after.headers
    .map((header) => header.trim())
    .filter((header) => !oldNames.has(header));
  const paired = new Set(oldNames.values());
  const removedColumns = before.headers
    .map((header) => header.trim())
    .filter((header) => !paired.has(header));
  const equal = valueComparer(options);
  const compared = columns.filter((column) => !ignored.has(headerKey(column)));

  // Old rows take the new file's column names, so both sides can be read the same way.
  const newNames = new Map([...oldNames].map(([now, old]) => [old, now]));
  const oldRows = records({
    headers: before.headers.map(
      (header) => newNames.get(header.trim()) ?? header,
    ),
    rows: before.rows,
  });
  const newRows = records(after);

  const wanted = options.key;
  const keyColumn =
    wanted === null
      ? undefined
      : (columns.find((column) => column === wanted.trim()) ??
        columns.find((column) => headerKey(column) === headerKey(wanted)));
  let keyed: {
    old: Map<string, Record<string, string>>;
    new: Map<string, Record<string, string>>;
    order: string[];
  };
  const duplicates = { before: 0, after: 0 };
  if (options.key !== null) {
    if (keyColumn === undefined)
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
    const oldMap = index(oldRows, keyColumn, "before");
    const newMap = index(newRows, keyColumn, "after");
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
      keyColumn === undefined
        ? id
        : ((newRow ?? oldRow)?.[keyColumn] ?? id).trim();
    if (!oldRow && newRow) result.added.push({ key: label, row: newRow });
    else if (oldRow && !newRow)
      result.removed.push({ key: label, row: oldRow });
    else if (oldRow && newRow) {
      const cells = compared
        .filter((column) => !equal(oldRow[column] ?? "", newRow[column] ?? ""))
        .map((column) => ({
          column,
          before: oldRow[column] ?? "",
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
      ...result.addedColumns.map((name) => ["column added", "", name, "", ""]),
      ...result.removedColumns.map((name) => [
        "column removed",
        "",
        name,
        "",
        "",
      ]),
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
  const columns = [
    ...result.columns,
    ...result.addedColumns,
    ...result.removedColumns,
  ];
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
