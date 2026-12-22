import { writeCsv, type Delimiter } from "../_table/csv";
import { parseJson, type JsonError } from "../_table/format";
import type { Table } from "../_table/table";

/** How arrays inside a record are written: joined into one cell, kept as JSON, or spread over numbered columns. */
export type ArrayMode = "join" | "json" | "columns";

export type JsonToCsvOptions = {
  /** Dotted path of the array that holds the rows; "" is the top level, undefined picks the likeliest one. */
  path?: string;
  arrays: ArrayMode;
  delimiter: Delimiter;
  header: boolean;
  bom: boolean;
  guardFormulas: boolean;
};

/** An array in the document that could be used as the rows. */
export type RowSource = { path: string; count: number; objects: boolean };

export type JsonToCsvResult =
  | {
      ok: true;
      output: string;
      /** The rows and columns written, for a preview table. */
      table: Table;
      sources: RowSource[];
      path: string;
    }
  | { ok: false; error: JsonError };

const MAX_DEPTH = 4;

/** Returns whether a value is a plain JSON object. */
const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Writes a single JSON value as cell text. */
const scalarText = (value: unknown): string => {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  return String(value);
};

/** Lists the arrays in a document that could become rows, the top level first. */
export const findRowSources = (value: unknown): RowSource[] => {
  const found: RowSource[] = [];
  /** Walks objects a few levels deep, noting each array it meets. */
  const walk = (node: unknown, path: string, depth: number) => {
    if (Array.isArray(node)) {
      found.push({ path, count: node.length, objects: node.some(isObject) });
      return;
    }
    if (!isObject(node) || depth >= MAX_DEPTH) return;
    for (const [key, child] of Object.entries(node)) {
      walk(child, path ? `${path}.${key}` : key, depth + 1);
    }
  };
  walk(value, "", 0);
  return found;
};

/** Picks the array most likely to be the rows: the top level, or else the longest array of objects. */
export const pickRowSource = (sources: readonly RowSource[]): string | null => {
  if (sources.some((source) => source.path === "")) return "";
  const best = [...sources].sort(
    (a, b) => Number(b.objects) - Number(a.objects) || b.count - a.count,
  )[0];
  return best ? best.path : null;
};

/** Reads the value at a dotted path. */
const valueAt = (value: unknown, path: string): unknown =>
  path === ""
    ? value
    : path
        .split(".")
        .reduce<unknown>(
          (node, key) => (isObject(node) ? node[key] : undefined),
          value,
        );

/** Flattens one record into column → cell text, naming nested fields with dots. */
export const flattenRecord = (
  value: unknown,
  arrays: ArrayMode,
): Map<string, string> => {
  const cells = new Map<string, string>();
  /** Adds a value under its dotted name, going into objects and arrays as needed. */
  const add = (node: unknown, key: string) => {
    if (Array.isArray(node)) {
      if (node.length === 0) cells.set(key, "");
      else if (arrays === "columns")
        node.forEach((item, index) =>
          add(item, key ? `${key}.${index}` : String(index)),
        );
      else if (
        arrays === "join" &&
        node.every((item) => !isObject(item) && !Array.isArray(item))
      )
        cells.set(key, node.map(scalarText).join("; "));
      else cells.set(key, JSON.stringify(node));
      return;
    }
    if (isObject(node)) {
      const entries = Object.entries(node);
      if (entries.length === 0 && key) cells.set(key, "");
      for (const [child, inner] of entries)
        add(inner, key ? `${key}.${child}` : child);
      return;
    }
    cells.set(key || "value", scalarText(node));
  };
  add(value, "");
  return cells;
};

/** Converts JSON (an array of records, or an object holding one) to CSV. */
export const jsonToCsv = (
  text: string,
  options: JsonToCsvOptions,
): JsonToCsvResult => {
  const parsed = parseJson(text);
  if (!parsed.ok) return parsed;
  const sources = findRowSources(parsed.value);
  const path =
    options.path !== undefined &&
    sources.some((source) => source.path === options.path)
      ? options.path
      : (pickRowSource(sources) ?? "");
  const target = valueAt(parsed.value, path);
  const records = Array.isArray(target) ? target : [target];
  const flattened = records.map((record) =>
    flattenRecord(record, options.arrays),
  );

  const columns: string[] = [];
  const seen = new Set<string>();
  for (const record of flattened) {
    for (const key of record.keys()) {
      if (!seen.has(key)) {
        seen.add(key);
        columns.push(key);
      }
    }
  }
  const rows = flattened.map((record) =>
    columns.map((column) => record.get(column) ?? ""),
  );
  return {
    ok: true,
    output: writeCsv(options.header ? [columns, ...rows] : rows, {
      delimiter: options.delimiter,
      bom: options.bom,
      guardFormulas: options.guardFormulas,
    }),
    table: { headers: columns, rows },
    sources,
    path,
  };
};
