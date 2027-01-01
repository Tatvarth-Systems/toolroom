import { stringifyJson, type JsonIndent } from "../_table/format";
import { coerceCell, toTable } from "../_table/table";

/** One cell as read from the page, before row and column spans are laid out. */
export type RawCell = {
  text: string;
  rowSpan: number;
  colSpan: number;
  header: boolean;
};

/** One table as read from the page. */
export type RawTable = { caption: string; rows: RawCell[][] };

/** A table laid out on a grid, ready to save. */
export type GridTable = {
  caption: string;
  rows: string[][];
  headerRows: number;
};

const MAX_SPAN = 1000;

/** Lays cells out on a grid, honouring rowspan and colspan; spanned cells repeat the value or stay empty. */
export const layoutTable = (
  rows: readonly (readonly RawCell[])[],
  repeatSpans: boolean,
): string[][] => {
  const grid: string[][] = [];
  rows.forEach((row, r) => {
    grid[r] ??= [];
    let c = 0;
    for (const cell of row) {
      while (grid[r][c] !== undefined) c += 1;
      const rowSpan = Math.min(Math.max(1, cell.rowSpan || 1), rows.length - r);
      const colSpan = Math.min(Math.max(1, cell.colSpan || 1), MAX_SPAN);
      for (let dr = 0; dr < rowSpan; dr += 1) {
        grid[r + dr] ??= [];
        for (let dc = 0; dc < colSpan; dc += 1) {
          grid[r + dr][c + dc] =
            dr === 0 && dc === 0 ? cell.text : repeatSpans ? cell.text : "";
        }
      }
      c += colSpan;
    }
  });
  const width = grid.reduce((widest, row) => Math.max(widest, row.length), 0);
  return grid.map((row) =>
    Array.from({ length: width }, (_, index) => row[index] ?? ""),
  );
};

/** Counts the leading rows made only of header cells. */
export const countHeaderRows = (
  rows: readonly (readonly RawCell[])[],
): number => {
  let count = 0;
  while (
    count < rows.length &&
    rows[count].length > 0 &&
    rows[count].every((cell) => cell.header)
  )
    count += 1;
  return count;
};

/** Combines several header rows into one, joining the distinct labels above each column with " / ". */
export const mergeHeaderRows = (
  rows: readonly (readonly string[])[],
): string[] =>
  (rows[0] ?? []).map((_, column) =>
    rows
      .map((row) => row[column].trim())
      .filter(
        (label, index, labels) =>
          label !== "" && labels.indexOf(label) === index,
      )
      .join(" / "),
  );

/** Lays out a raw table; with mergeHeaders, several header rows become one. */
export const toGridTable = (
  table: RawTable,
  options: { repeatSpans: boolean; mergeHeaders: boolean },
): GridTable => {
  const headerRows = countHeaderRows(table.rows);
  // Headers are always repeated across their span, so every column gets a name.
  const header = layoutTable(table.rows.slice(0, headerRows), true);
  const body = layoutTable(table.rows, options.repeatSpans).slice(headerRows);
  const width = Math.max(header[0]?.length ?? 0, body[0]?.length ?? 0);
  /** Pads a row to the table's width. */
  const pad = (row: readonly string[]) =>
    Array.from({ length: width }, (_, index) => row[index] ?? "");
  if (options.mergeHeaders && headerRows > 1) {
    return {
      caption: table.caption,
      rows: [mergeHeaderRows(header.map(pad)), ...body.map(pad)],
      headerRows: 1,
    };
  }
  return {
    caption: table.caption,
    rows: [...header, ...body].map(pad),
    headerRows,
  };
};

const BLOCK = new Set([
  "ADDRESS",
  "ARTICLE",
  "BLOCKQUOTE",
  "DD",
  "DIV",
  "DL",
  "DT",
  "FIGCAPTION",
  "FIGURE",
  "FOOTER",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "HEADER",
  "HR",
  "LI",
  "MAIN",
  "NAV",
  "OL",
  "P",
  "PRE",
  "SECTION",
  "TABLE",
  "TR",
  "UL",
]);
const SKIP = new Set([
  "SCRIPT",
  "STYLE",
  "TEMPLATE",
  "NOSCRIPT",
  "SVG",
  "BUTTON",
]);

/** Tells whether an element is hidden by its own attributes; styles from a style sheet aren't known here. */
const isHidden = (element: Element): boolean =>
  element.hasAttribute("hidden") ||
  element.getAttribute("aria-hidden") === "true" ||
  /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)/i.test(
    element.getAttribute("style") ?? "",
  );

/** Returns how many rows a cell covers: 0 means to the end of its row group, which a span never leaves. */
export const spannedRows = (rowSpan: number, rowsLeft: number): number =>
  rowSpan === 0 ? rowsLeft : Math.min(rowSpan, rowsLeft);

/** Reads the visible text of an element: <br> and block elements become line breaks, runs of spaces collapse. */
export const cellText = (element: Element): string => {
  const parts: string[] = [];
  /** Walks the element's children, collecting text. */
  const walk = (node: Node) => {
    if (node.nodeType === 3) {
      parts.push((node.nodeValue ?? "").replace(/\s+/g, " "));
      return;
    }
    if (node.nodeType !== 1) return;
    const tag = (node as Element).tagName.toUpperCase();
    if (SKIP.has(tag) || isHidden(node as Element)) return;
    if (tag === "BR") {
      parts.push("\n");
      return;
    }
    if (tag === "IMG") {
      parts.push((node as Element).getAttribute("alt") ?? "");
      return;
    }
    const block = BLOCK.has(tag);
    if (block) parts.push("\n");
    node.childNodes.forEach(walk);
    if (block) parts.push("\n");
    // Cells of a table inside the cell.
    if (tag === "TD" || tag === "TH") parts.push(" ");
  };
  element.childNodes.forEach(walk);
  return parts
    .join("")
    .split("\n")
    .map((line) => line.replace(/ {2,}/g, " ").trim())
    .filter((line) => line !== "")
    .join("\n");
};

/** Finds every table in a piece of HTML and reads its cells; needs a browser. */
export const readHtmlTables = (html: string): RawTable[] => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return [...doc.querySelectorAll("table")].map((table) => ({
    caption: table.caption ? cellText(table.caption) : "",
    rows: [...table.rows].map((row) =>
      [...row.cells].map((cell) => ({
        text: cellText(cell),
        rowSpan: spannedRows(
          cell.rowSpan,
          ((row.parentElement as HTMLTableSectionElement).rows?.length ?? 1) -
            row.sectionRowIndex,
        ),
        colSpan: cell.colSpan,
        header: cell.tagName === "TH",
      })),
    ),
  }));
};

/** Describes a table for the picker, e.g. "Table 2: Prices (12 rows × 4 columns)". */
export const tableLabel = (table: GridTable, index: number): string => {
  const columns = table.rows[0]?.length ?? 0;
  const rows = table.rows.length - table.headerRows;
  const name =
    table.caption ||
    table.rows[0]?.slice(0, 3).filter(Boolean).join(", ") ||
    "untitled";
  const short = name.length > 40 ? `${name.slice(0, 39)}…` : name;
  return `Table ${index + 1}: ${short} (${rows} ${rows === 1 ? "row" : "rows"} × ${columns} ${columns === 1 ? "column" : "columns"})`;
};

/** Writes a laid-out table as JSON records keyed by its header, with numbers and booleans typed. */
export const gridToJson = (
  rows: string[][],
  hasHeader: boolean,
  indent: JsonIndent,
): string => {
  const table = toTable(rows, hasHeader);
  const typed = { numbers: true, booleans: true, nulls: false };
  return stringifyJson(
    table.rows.map((row) =>
      Object.fromEntries(
        table.headers.map((header, index) => [
          header,
          coerceCell(row[index], typed),
        ]),
      ),
    ),
    indent,
  );
};
