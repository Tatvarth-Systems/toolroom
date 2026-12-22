import { parseCsv } from "../_table/csv";
import { inferColumnType, toTable, type Table } from "../_table/table";

export type HtmlTableOptions = {
  hasHeader: boolean;
  caption: string;
  /** Class attribute for the table element, e.g. "table table-striped". */
  className: string;
  /** Adds a small set of inline styles so the table looks tidy when pasted anywhere. */
  inlineStyles: boolean;
  /** Right-aligns columns that hold only numbers. */
  alignNumbers: boolean;
  /** Indents with two spaces; off writes everything on one line. */
  pretty: boolean;
};

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Escapes text for HTML content and attribute values. */
export const escapeHtml = (text: string): string =>
  text.replace(/[&<>"']/g, (char) => ESCAPES[char]);

/** Escapes a cell and keeps its line breaks as <br>. */
const cellHtml = (text: string): string =>
  escapeHtml(text).replace(/\r\n|\r|\n/g, "<br>");

const STYLES = {
  table: "border-collapse: collapse; font-family: sans-serif; font-size: 14px;",
  caption:
    "caption-side: top; padding: 6px 0; font-weight: 600; text-align: left;",
  th: "border: 1px solid #d0d7de; padding: 6px 10px; background: #f6f8fa; text-align: left;",
  td: "border: 1px solid #d0d7de; padding: 6px 10px;",
};

/** Builds a tag's attribute string from name/value pairs, skipping empty ones. */
const attrs = (pairs: Record<string, string>): string =>
  Object.entries(pairs)
    .filter(([, value]) => value !== "")
    .map(([name, value]) => ` ${name}="${escapeHtml(value)}"`)
    .join("");

/** Builds an HTML <table> from a parsed table. */
export const tableToHtml = (
  table: Table,
  options: HtmlTableOptions,
): string => {
  const numeric = table.headers.map(
    (_, column) =>
      options.alignNumbers &&
      inferColumnType(table.rows.map((row) => row[column])) === "number",
  );
  /** Adds the style attribute for a cell, if any. */
  const cellStyle = (base: string, column: number) => {
    const align = numeric[column] ? "text-align: right;" : "";
    return [options.inlineStyles ? base : "", align].filter(Boolean).join(" ");
  };
  const nl = options.pretty ? "\n" : "";
  const i = (depth: number) => (options.pretty ? "  ".repeat(depth) : "");

  const lines: string[] = [
    `<table${attrs({ class: options.className.trim(), style: options.inlineStyles ? STYLES.table : "" })}>`,
  ];
  if (options.caption.trim()) {
    lines.push(
      `${i(1)}<caption${attrs({ style: options.inlineStyles ? STYLES.caption : "" })}>${escapeHtml(options.caption.trim())}</caption>`,
    );
  }
  if (options.hasHeader) {
    lines.push(`${i(1)}<thead>`, `${i(2)}<tr>`);
    table.headers.forEach((header, column) =>
      lines.push(
        `${i(3)}<th${attrs({ scope: "col", style: cellStyle(STYLES.th, column) })}>${cellHtml(header)}</th>`,
      ),
    );
    lines.push(`${i(2)}</tr>`, `${i(1)}</thead>`);
  }
  lines.push(`${i(1)}<tbody>`);
  for (const row of table.rows) {
    lines.push(`${i(2)}<tr>`);
    row.forEach((cell, column) =>
      lines.push(
        `${i(3)}<td${attrs({ style: cellStyle(STYLES.td, column) })}>${cellHtml(cell)}</td>`,
      ),
    );
    lines.push(`${i(2)}</tr>`);
  }
  lines.push(`${i(1)}</tbody>`, "</table>");
  return lines.join(nl);
};

/** Converts CSV text into an HTML table; returns null for empty input. */
export const csvToHtmlTable = (
  text: string,
  options: HtmlTableOptions,
): { output: string; table: Table } | null => {
  if (!text.trim()) return null;
  const table = toTable(parseCsv(text).rows, options.hasHeader);
  return { output: tableToHtml(table, options), table };
};
