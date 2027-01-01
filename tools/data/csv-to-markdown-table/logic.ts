import { parseCsv } from "../_table/csv";
import { inferColumnType, toTable, type Table } from "../_table/table";

export type TableFormat = "markdown" | "ascii" | "unicode" | "jira";
export type Alignment = "auto" | "left" | "center" | "right";

export type TextTableOptions = {
  format: TableFormat;
  alignment: Alignment;
  hasHeader: boolean;
  /** Pads Markdown cells so the columns line up in plain text. */
  pad: boolean;
};

type ColumnAlign = "left" | "center" | "right" | "none";

const WIDE =
  /[\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60\uFFE0-\uFFE6\u{20000}-\u{3FFFF}]|\p{Emoji_Presentation}|\uFE0F|^\p{Regional_Indicator}{2}/u;
const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });

/** Returns how many monospace columns text takes up: wide CJK characters and emoji count as two. */
export const displayWidth = (text: string): number => {
  let width = 0;
  for (const { segment } of segmenter.segment(text))
    width += WIDE.test(segment) ? 2 : 1;
  return width;
};

/** Pads text to a display width with the given alignment. */
const padCell = (text: string, width: number, align: ColumnAlign): string => {
  const gap = Math.max(0, width - displayWidth(text));
  if (align === "right") return " ".repeat(gap) + text;
  if (align === "center")
    return (
      " ".repeat(Math.floor(gap / 2)) + text + " ".repeat(Math.ceil(gap / 2))
    );
  return text + " ".repeat(gap);
};

/** Decides each column's alignment; "auto" right-aligns columns of numbers. */
const columnAligns = (table: Table, alignment: Alignment): ColumnAlign[] =>
  table.headers.map((_, column) => {
    if (alignment !== "auto") return alignment;
    return inferColumnType(table.rows.map((row) => row[column])) === "number"
      ? "right"
      : "none";
  });

/** Makes a cell safe for Markdown: pipes escaped, line breaks as <br>. */
const markdownCell = (cell: string): string =>
  cell.replaceAll("|", "\\|").replace(/\r\n|\r|\n/g, "<br>");

/** Makes a cell safe for plain-text and wiki tables: one line, pipes escaped for Jira. */
const lineCell = (cell: string): string => cell.replace(/\r\n|\r|\n/g, " ");

/** Works out each column's width across the header and every row. */
const widths = (rows: readonly (readonly string[])[]): number[] =>
  (rows[0] ?? []).map((_, column) =>
    rows.reduce(
      (widest, row) => Math.max(widest, displayWidth(row[column] ?? "")),
      0,
    ),
  );

/** Writes a GitHub-flavoured Markdown table. */
const markdown = (
  table: Table,
  aligns: ColumnAlign[],
  pad: boolean,
): string => {
  const rows = [table.headers, ...table.rows].map((row) =>
    row.map(markdownCell),
  );
  const sizes = pad
    ? widths(rows).map((width) => Math.max(3, width))
    : aligns.map(() => 3);
  const line = (cells: readonly string[]) =>
    `| ${cells.map((cell, index) => (pad ? padCell(cell, sizes[index], aligns[index]) : cell)).join(" | ")} |`;
  const rule = aligns.map((align, index) => {
    const dashes = "-".repeat(
      Math.max(
        1,
        sizes[index] - (align === "center" ? 2 : align === "none" ? 0 : 1),
      ),
    );
    if (align === "center") return `:${dashes}:`;
    if (align === "left") return `:${dashes}`;
    if (align === "right") return `${dashes}:`;
    return dashes;
  });
  return [
    line(rows[0]),
    `| ${rule.join(" | ")} |`,
    ...rows.slice(1).map(line),
  ].join("\n");
};

/** Writes a boxed plain-text table with ASCII or Unicode box-drawing characters. */
const boxed = (
  table: Table,
  aligns: ColumnAlign[],
  unicode: boolean,
  hasHeader: boolean,
): string => {
  const rows = [table.headers, ...table.rows].map((row) => row.map(lineCell));
  const body = hasHeader ? rows : rows.slice(1);
  const sizes = widths(body.length ? body : rows);
  const [h, v, tl, tm, tr, ml, mm, mr, bl, bm, br] = unicode
    ? ["─", "│", "┌", "┬", "┐", "├", "┼", "┤", "└", "┴", "┘"]
    : ["-", "|", "+", "+", "+", "+", "+", "+", "+", "+", "+"];
  const border = (left: string, middle: string, right: string) =>
    left + sizes.map((size) => h.repeat(size + 2)).join(middle) + right;
  const line = (cells: readonly string[]) =>
    v +
    cells
      .map((cell, index) => ` ${padCell(cell, sizes[index], aligns[index])} `)
      .join(v) +
    v;
  const out = [border(tl, tm, tr)];
  if (hasHeader) out.push(line(rows[0]), border(ml, mm, mr));
  out.push(...rows.slice(1).map(line), border(bl, bm, br));
  return out.join("\n");
};

/** Writes Jira and Confluence wiki markup: || for header cells, | for the rest. */
const jira = (table: Table, hasHeader: boolean): string => {
  const cell = (text: string) => lineCell(text).replaceAll("|", "\\|") || " ";
  const lines = table.rows.map((row) => `|${row.map(cell).join("|")}|`);
  return (
    hasHeader ? [`||${table.headers.map(cell).join("||")}||`, ...lines] : lines
  ).join("\n");
};

/** Converts CSV text into a Markdown, ASCII, Unicode or Jira table; returns null for empty input. */
export const csvToTextTable = (
  text: string,
  options: TextTableOptions,
): { output: string; table: Table } | null => {
  if (!text.trim()) return null;
  const table = toTable(parseCsv(text).rows, options.hasHeader);
  const aligns = columnAligns(table, options.alignment);
  const output =
    options.format === "markdown"
      ? markdown(table, aligns, options.pad)
      : options.format === "jira"
        ? jira(table, options.hasHeader)
        : boxed(
            table,
            aligns.map((align) => (align === "none" ? "left" : align)),
            options.format === "unicode",
            options.hasHeader,
          );
  return { output, table };
};
