import { isVisualOrder, toLogicalOrder } from "../_kit/devanagari";
import {
  gapBetween,
  isApart,
  joinPieces,
  makeLines,
  median,
  readingOrder,
  splitWide,
  type Line,
  type PageText,
  type Piece,
} from "../_kit/page-text";
import {
  BULLET,
  findRepeats,
  isListTable,
  joinLines,
  makeParagraphs,
  readSizes,
  withoutRepeats,
  type NumberedPage,
  type Paragraph,
} from "../_kit/paragraphs";
import { findCuts, findPageTables, readTable } from "../_kit/tables";

/** How the text is written: as flowing paragraphs, line by line, spaced like the page, or as Markdown. */
export type TextStyle = "flow" | "lines" | "layout" | "markdown";

export type TextOptions = {
  style: TextStyle;
  /** Leaves out headers, footers and page numbers that come back on most pages. */
  dropRepeats: boolean;
  /** What stands between pages. */
  between: "gap" | "label" | "none";
};

/** Writes one line, with a tab where the text jumps to another column. */
const writeLine = (line: Line, write = joinPieces): string =>
  splitWide(line, 2).map(write).join("\t");

/** Writes a page as paragraphs, column by column. */
const writeFlow = (pieces: readonly Piece[]): string =>
  readingOrder(pieces)
    .flatMap((part) => makeParagraphs(makeLines(part)))
    .reduce((text, { lines, kind }, index, all) => {
      const written =
        kind === "code"
          ? lines.map((line) => writeLine(line)).join("\n")
          : joinLines(lines.map((line) => writeLine(line)));
      const before = all[index - 1];
      // Entries of a list and rows of a table stay together.
      const isRow =
        before?.kind === kind &&
        kind !== "text" &&
        lines[0].baseline - before.lines.at(-1)!.baseline < lines[0].size * 2.2;
      return text ? `${text}${isRow ? "\n" : "\n\n"}${written}` : written;
    }, "");

/** Writes a page line by line, column by column, with an empty line at larger gaps. */
const writeLines = (pieces: readonly Piece[]): string =>
  readingOrder(pieces)
    .map((part) => {
      const lines = makeLines(part);
      const pitch = median(
        lines
          .slice(1)
          .map((line, index) => line.baseline - lines[index].baseline),
      );
      return lines
        .map((line, index) => {
          const step = index && line.baseline - lines[index - 1].baseline;
          return (step > pitch * 1.6 ? "\n" : "") + writeLine(line);
        })
        .join("\n");
    })
    .join("\n\n");

/** Writes a page with spaces that keep everything about where it was. */
const writeLayout = (pieces: readonly Piece[]): string => {
  const lines = makeLines(pieces);
  if (!lines.length) return "";
  const letter =
    median(
      pieces.flatMap(({ text, left, right }) =>
        text.length > 2 ? (right - left) / text.length : [],
      ),
    ) || 5;
  const start = Math.min(...lines.map(({ left }) => left));
  const size = median(lines.map((line) => line.size)) || 10;
  return lines
    .map((line, index) => {
      const empty = index
        ? Math.round(
            (line.baseline - lines[index - 1].baseline) / (size * 1.25) - 1,
          )
        : 0;
      const text = [...line.pieces]
        .sort((a, b) => a.left - b.left)
        .reduce((sum, piece, at, all) => {
          const column = Math.round((piece.left - start) / letter);
          const last = all[at - 1];
          if (!last) return " ".repeat(column) + piece.text;
          const isNear = gapBetween(last, piece) < piece.size * 0.9;
          const spaces = isNear
            ? Number(isApart(last, piece))
            : Math.max(2, column - sum.length);
          return sum + " ".repeat(spaces) + piece.text;
        }, "");
      return "\n".repeat(Math.min(Math.max(0, empty), 3)) + text;
    })
    .join("\n");
};

/** Puts a backslash before characters that would otherwise turn into Markdown formatting. */
const escape = (text: string): string =>
  text
    .replace(/[\\*`<[\]]/g, "\\$&")
    .replace(/(^|\s)_|_(?=\s|$)/g, (match) => match.replace("_", "\\_"));

/** Writes pieces with bold, italic and links as Markdown. */
const writeMarks = (pieces: readonly Piece[], plain = false): string => {
  type Run = { text: string; bold: boolean; italic: boolean; link?: string };
  const runs: Run[] = [];
  pieces.forEach((piece, index) => {
    const last = pieces[index - 1];
    const space = last && isApart(last, piece) ? " " : "";
    const bold = !plain && Boolean(piece.bold);
    const italic = !plain && Boolean(piece.italic);
    const run = runs.at(-1);
    if (
      run &&
      run.bold === bold &&
      run.italic === italic &&
      run.link === piece.link
    )
      run.text += space + escape(piece.text);
    else {
      if (run && space) run.text += " ";
      runs.push({ text: escape(piece.text), bold, italic, link: piece.link });
    }
  });
  return runs
    .map(({ text, bold, italic, link }) => {
      const [, before, inner, after] = /^(\s*)([^]*?)(\s*)$/.exec(text)!;
      if (!inner) return text;
      const mark = bold && italic ? "***" : bold ? "**" : italic ? "*" : "";
      const marked = `${mark}${inner}${mark}`;
      return `${before}${link ? `[${marked}](${link.replace(/[ ()]/g, encodeURIComponent)})` : marked}${after}`;
    })
    .join("");
};

/** Writes rows as a Markdown table. */
export const writeMarkdownTable = (rows: readonly string[][]): string => {
  /** Writes one row. */
  const line = (cells: readonly string[]) =>
    `| ${cells.map((cell) => escape(cell).replaceAll("|", "\\|")).join(" | ")} |`;
  const [head, ...body] = rows;
  return [line(head), line(head.map(() => "---")), ...body.map(line)].join(
    "\n",
  );
};

/** Writes a paragraph as Markdown. */
const writeParagraph = (
  { lines, kind }: Paragraph,
  { body, headings }: ReturnType<typeof readSizes>,
  left: number,
): string => {
  if (kind === "code")
    return ["```", ...lines.map((line) => joinPieces(line.pieces)), "```"].join(
      "\n",
    );
  const plain = joinLines(lines.map((line) => joinPieces(line.pieces)));
  const [{ size }] = lines;
  if (size > body * 1.12 && plain.length < 200 && /[\p{L}\p{N}]/u.test(plain)) {
    const level = headings.findIndex((other) => size > other - body * 0.08);
    const title = joinLines(
      lines.map(({ pieces }) => writeMarks(pieces, true)),
    );
    return `${"#".repeat(Math.min(level < 0 ? 4 : level + 1, 4))} ${title}`;
  }
  const text = joinLines(lines.map(({ pieces }) => writeMarks(pieces)));
  if (kind === "list") {
    const depth = Math.min(
      3,
      Math.max(0, Math.round((lines[0].left - left) / (body * 2 || 1)) - 1),
    );
    const clean = text.replace(/^\\(?=\*)/, "");
    const entry = BULLET.test(clean)
      ? `- ${clean.replace(BULLET, "")}`
      : clean.replace(/^\(?(\d+)[.)]\s+/, "$1. ");
    return "  ".repeat(depth) + entry;
  }
  // A line that happens to start like a heading, a quote or a list isn't one.
  return text.replace(/^([#>+-]|\d+\.)(?=\s)/, "\\$1");
};

/** Writes a page as Markdown with headings, lists, tables and links. */
const writeMarkdown = (
  text: PageText,
  pieces: readonly Piece[],
  sizes: ReturnType<typeof readSizes>,
): string => {
  const page = { ...text, layers: [{ angle: 0, pieces: [...pieces] }] };
  const tables = findPageTables(page, 0)
    .map((block) => ({
      top: block.top,
      left: Math.min(...block.lines.map((line) => line.left)),
      right: Math.max(...block.lines.map((line) => line.right)),
      bottom: block.bottom,
      rows: readTable({ blocks: [block] }, findCuts([block])),
    }))
    .filter(
      ({ rows }) => rows.length > 1 && rows[0].length > 1 && !isListTable(rows),
    );
  /** Finds the table that a piece is a part of. */
  const tableOf = (piece: Piece) =>
    tables.find(
      ({ top, bottom, left, right }) =>
        piece.baseline > top &&
        piece.baseline < bottom &&
        piece.left >= left - 1 &&
        piece.right <= right + 1,
    );
  const free = pieces.filter((piece) => !tableOf(piece));
  const left = Math.min(...free.map((piece) => piece.left));
  const parts = readingOrder(free).flatMap((part) =>
    makeParagraphs(makeLines(part)).map((paragraph) => ({
      top: paragraph.lines[0].baseline,
      kind: paragraph.kind,
      text: writeParagraph(paragraph, sizes, left),
    })),
  );
  for (const table of tables) {
    const place = parts.findIndex(({ top }) => top > table.bottom - 1);
    parts.splice(place < 0 ? parts.length : place, 0, {
      top: table.top,
      kind: "text",
      text: writeMarkdownTable(table.rows),
    });
  }
  return parts.reduce((sum, { kind, text: written }, index) => {
    const isList = kind === "list" && parts[index - 1]?.kind === "list";
    return sum ? `${sum}${isList ? "\n" : "\n\n"}${written}` : written;
  }, "");
};

/** Writes the text of pages in the chosen style. */
export const writeText = (
  pages: readonly NumberedPage[],
  { style, dropRepeats, between }: TextOptions,
): string => {
  const texts = pages.map(({ text }) => text);
  const repeats = dropRepeats ? findRepeats(texts) : new Set<string>();
  const sizes = readSizes(texts);
  const written = pages.map(({ page, text }) => {
    const body = text.layers
      .map(({ pieces }, index) => {
        const kept = index ? pieces : withoutRepeats(pieces, repeats);
        if (style === "flow") return writeFlow(kept);
        if (style === "lines") return writeLines(kept);
        if (style === "layout") return writeLayout(kept);
        return writeMarkdown(text, kept, sizes);
      })
      .filter(Boolean)
      .join("\n\n");
    if (between !== "label") return body;
    const label =
      style === "markdown"
        ? `<!-- Page ${page + 1} -->`
        : `--- Page ${page + 1} ---`;
    return `${label}\n\n${body}`.trim();
  });
  const joint = between === "none" && style !== "markdown" ? "\n" : "\n\n";
  const text = written
    .filter(Boolean)
    .join(joint)
    .replace(/[^\S\n]+$/gm, "")
    .normalize("NFC");
  return isVisualOrder(text) ? toLogicalOrder(text) : text;
};
