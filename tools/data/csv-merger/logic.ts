import { parseCsv, type Delimiter } from "../_table/csv";
import { toTable } from "../_table/table";

export type MergeSource = { name: string; text: string };

export type MergeOptions = {
  /** Line up columns by header name, or simply by position. */
  mode: "names" | "position";
  hasHeader: boolean;
  /** Treats "Email", " email" and "E_MAIL" as the same column when lining up by name. */
  looseNames: boolean;
  /** Adds a column saying which file each row came from. */
  sourceColumn: boolean;
};

export type MergedFile = {
  name: string;
  rows: number;
  delimiter: Delimiter;
  missing: string[];
};

export type MergeResult = {
  headers: string[] | null;
  rows: string[][];
  files: MergedFile[];
};

const SOURCE_HEADER = "Source file";

/** Normalises a header for matching: case, spaces, underscores and hyphens ignored. */
export const headerKey = (header: string, loose: boolean): string =>
  loose ? header.toLocaleLowerCase().replace(/[\s_\-.]+/g, "") : header;

/** Gives each header of one file its matching key; a second column with the same key gets its own, so no data is lost. */
const keysOf = (headers: readonly string[], loose: boolean): string[] => {
  const seen = new Map<string, number>();
  return headers.map((header) => {
    const key = headerKey(header, loose);
    const count = (seen.get(key) ?? 0) + 1;
    seen.set(key, count);
    return count === 1 ? key : `${key}\u0000${count}`;
  });
};

/** Combines several CSV files into one, lining columns up by name or by position. */
export const mergeCsv = (
  sources: readonly MergeSource[],
  options: MergeOptions,
): MergeResult => {
  const parsed = sources.map((source) => {
    const result = parseCsv(source.text);
    return {
      name: source.name,
      delimiter: result.delimiter,
      table: toTable(result.rows, options.hasHeader),
    };
  });

  if (!options.hasHeader || options.mode === "position") {
    const width = parsed.reduce(
      (widest, file) => Math.max(widest, file.table.headers.length),
      0,
    );
    const first = parsed[0]?.table.headers ?? [];
    const base = options.hasHeader
      ? Array.from(
          { length: width },
          (_, index) => first[index] ?? `Column ${index + 1}`,
        )
      : null;
    const rows = parsed.flatMap((file) =>
      file.table.rows.map((row) => {
        const padded = Array.from(
          { length: width },
          (_, index) => row[index] ?? "",
        );
        return options.sourceColumn ? [...padded, file.name] : padded;
      }),
    );
    return {
      headers: base && (options.sourceColumn ? [...base, SOURCE_HEADER] : base),
      rows,
      files: parsed.map((file) => ({
        name: file.name,
        rows: file.table.rows.length,
        delimiter: file.delimiter,
        missing: [],
      })),
    };
  }

  const order: string[] = [];
  const labels = new Map<string, string>();
  for (const file of parsed) {
    const keys = keysOf(file.table.headers, options.looseNames);
    for (const [index, header] of file.table.headers.entries()) {
      const key = keys[index];
      if (!labels.has(key)) {
        labels.set(key, header.trim() || header);
        order.push(key);
      }
    }
  }
  const headers = order.map((key) => labels.get(key) ?? key);
  const rows: string[][] = [];
  const files: MergedFile[] = [];
  for (const file of parsed) {
    const positions = new Map(
      keysOf(file.table.headers, options.looseNames).map((key, index) => [
        key,
        index,
      ]),
    );
    const lookup = order.map((key) => positions.get(key));
    for (const row of file.table.rows) {
      const merged = lookup.map((index) =>
        index === undefined ? "" : (row[index] ?? ""),
      );
      rows.push(options.sourceColumn ? [...merged, file.name] : merged);
    }
    files.push({
      name: file.name,
      rows: file.table.rows.length,
      delimiter: file.delimiter,
      missing: order
        .filter((key) => !positions.has(key))
        .map((key) => labels.get(key) ?? key),
    });
  }
  return {
    headers: options.sourceColumn ? [...headers, SOURCE_HEADER] : headers,
    rows,
    files,
  };
};
