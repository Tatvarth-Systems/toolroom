export type SplitBy =
  | { kind: "rows"; size: number }
  | { kind: "files"; count: number }
  | { kind: "column"; column: number };

export type Part = { label: string; rows: string[][] };

export type SplitResult = { parts: Part[]; error?: string };

/** More files than this is almost certainly a mistake, such as splitting on an ID column. */
export const MAX_PARTS = 1000;

/** Makes a value safe to use in a file name. */
export const safeName = (value: string): string =>
  value
    .trim()
    .replace(/[\\/:*?"<>|\u0000-\u001F]+/g, "_")
    .replace(/\s+/g, " ")
    .slice(0, 60) || "(empty)";

/** Splits data rows into parts by size, by number of files, or by the value of a column. */
export const splitRows = (
  rows: readonly string[][],
  by: SplitBy,
): SplitResult => {
  if (by.kind === "column") {
    const groups = new Map<string, string[][]>();
    for (const row of rows) {
      const value = (row[by.column] ?? "").trim();
      const group = groups.get(value);
      if (group) group.push(row);
      else groups.set(value, [row]);
    }
    if (groups.size > MAX_PARTS) {
      return {
        parts: [],
        error: `This column has ${groups.size} different values, which would make too many files. Choose a column with fewer distinct values.`,
      };
    }
    // Names that clash after cleaning get a number, so no file overwrites another in the ZIP.
    const used = new Map<string, number>();
    return {
      parts: [...groups].map(([value, groupRows]) => {
        const base = safeName(value);
        const seen = (used.get(base.toLowerCase()) ?? 0) + 1;
        used.set(base.toLowerCase(), seen);
        return {
          label: seen > 1 ? `${base} (${seen})` : base,
          rows: groupRows,
        };
      }),
    };
  }
  // Part sizes: fixed for "rows"; for "files", as even as possible, with earlier parts one row larger.
  const sizes: number[] = [];
  if (by.kind === "rows") {
    const size = Math.max(1, Math.floor(by.size));
    for (let start = 0; start < rows.length; start += size)
      sizes.push(Math.min(size, rows.length - start));
  } else {
    const count = Math.min(Math.max(1, Math.floor(by.count)), rows.length);
    for (let index = 0; index < count; index += 1) {
      sizes.push(
        Math.floor(rows.length / count) + (index < rows.length % count ? 1 : 0),
      );
    }
  }
  if (sizes.length > MAX_PARTS) {
    return {
      parts: [],
      error: `That would make ${sizes.length} files. Use more rows per file.`,
    };
  }
  const digits = String(sizes.length).length;
  let start = 0;
  return {
    parts: sizes.map((size, index) => {
      const part = {
        label: `part-${String(index + 1).padStart(Math.max(2, digits), "0")}`,
        rows: rows.slice(start, start + size),
      };
      start += size;
      return part;
    }),
  };
};
