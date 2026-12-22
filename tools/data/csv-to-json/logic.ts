import { parseCsv, type CsvIssue, type Delimiter } from "../_table/csv";
import { stringifyJson, type JsonIndent } from "../_table/format";
import { coerceCell, toTable, type CoerceOptions } from "../_table/table";

export type CsvToJsonOptions = CoerceOptions & {
  delimiter: Delimiter | "auto";
  hasHeader: boolean;
  /** "objects" gives one object per row; "arrays" gives one array per row. */
  shape: "objects" | "arrays";
  /** Turns headers such as `address.city` into nested objects. */
  nested: boolean;
  indent: JsonIndent;
};

export type CsvToJsonResult = {
  output: string;
  rows: number;
  columns: number;
  delimiter: Delimiter;
  issues: CsvIssue[];
};

type JsonObject = Record<string, unknown>;

/** Returns whether a value is a plain object that more keys can be added to. */
const isObject = (value: unknown): value is JsonObject =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Sets `a.b.c` inside an object, falling back to a flat key when the path clashes with an existing value. */
export const setPath = (target: JsonObject, key: string, value: unknown) => {
  const parts = key.split(".");
  if (parts.length === 1 || parts.some((part) => part === "")) {
    target[key] = value;
    return;
  }
  let node = target;
  for (const part of parts.slice(0, -1)) {
    if (node[part] === undefined) node[part] = {};
    const next = node[part];
    if (!isObject(next)) {
      target[key] = value;
      return;
    }
    node = next;
  }
  const leaf = parts.at(-1) as string;
  if (isObject(node[leaf])) target[key] = value;
  else node[leaf] = value;
};

/** Converts CSV or other delimited text to JSON; returns null when there is nothing to convert. */
export const csvToJson = (
  text: string,
  options: CsvToJsonOptions,
): CsvToJsonResult | null => {
  if (!text.trim()) return null;
  const parsed = parseCsv(text, { delimiter: options.delimiter });
  const table = toTable(parsed.rows, options.hasHeader);
  const issues = [...parsed.issues];
  const expected = parsed.rows[0]?.length ?? 0;
  parsed.rows.forEach((row, index) => {
    if (row.length !== expected) {
      issues.push({
        line: parsed.lines[index],
        message: `Has ${row.length} cells where the first row has ${expected}; missing cells were left empty.`,
      });
    }
  });

  const cell = (value: string) => coerceCell(value, options);
  const value =
    options.shape === "arrays"
      ? [
          ...(options.hasHeader ? [table.headers] : []),
          ...table.rows.map((row) => row.map(cell)),
        ]
      : table.rows.map((row) => {
          const record: JsonObject = {};
          table.headers.forEach((header, index) => {
            if (options.nested) setPath(record, header, cell(row[index]));
            else record[header] = cell(row[index]);
          });
          return record;
        });

  return {
    output: stringifyJson(value, options.indent),
    rows: table.rows.length,
    columns: table.headers.length,
    delimiter: parsed.delimiter,
    issues,
  };
};
