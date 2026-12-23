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

/** A page with its number in the file, counted from 0. */
export type NumberedPage = { page: number; text: PageText };

/** Marks in front of the entries of a list. The last ones stand for symbols of the font Wingdings. */
const BULLET = /^[•◦▪▫‣·●○■□➢➤✓✔–—*\uf0b7\uf0a7\uf0d8\uf0fc\uf076-](?=\s|$)\s*/;
const NUMBERED = /^(?:\(?\d{1,3}[.)]|\(?[a-z][.)])\s+/i;

/** Makes lines comparable that differ only in a number, such as a page number. */
const patternOf = (line: Line): string =>
  joinPieces(line.pieces).replace(/\d+/g, "#").replace(/\s+/g, " ").trim();

/** Finds the lines at the top and bottom that come back on most pages. */
export const findRepeats = (pages: readonly PageText[]): Set<string> => {
  const seen = new Map<string, number>();
  for (const { layers } of pages)
    for (const key of new Set(edgeLines(layers[0]?.pieces ?? []).map(keyOf)))
      seen.set(key, (seen.get(key) ?? 0) + 1);
  const enough = Math.max(3, pages.length * 0.5);
  return new Set(
    [...seen].filter(([, count]) => count >= enough).map(([key]) => key),
  );
};

/** Gives the first and last three lines of a page, where headers and footers are. */
const edgeLines = (pieces: readonly Piece[]): Line[] => {
  const lines = makeLines(pieces);
  return [...new Set([...lines.slice(0, 3), ...lines.slice(-3)])];
};

/** Names a line by its words and its height on the page. */
const keyOf = (line: Line): string =>
  `${Math.round(line.baseline / 6)}:${patternOf(line)}`;

/** Takes repeated headers and footers off a page. */
const withoutRepeats = (
  pieces: readonly Piece[],
  repeats: ReadonlySet<string>,
): Piece[] => {
  const gone = new Set(
    edgeLines(pieces)
      .filter((line) => repeats.has(keyOf(line)))
      .flatMap((line) => line.pieces),
  );
  return pieces.filter((piece) => !gone.has(piece));
};

/** Writes one line, with a tab where the text jumps to another column. */
const writeLine = (line: Line, write = joinPieces): string =>
  splitWide(line, 2).map(write).join("\t");

type Paragraph = { lines: Line[]; kind: "text" | "columns" | "list" | "code" };

/** Whether the first word of a line would have fitted on the line before, so that the break was meant. */
const isMeantBreak = (last: Line, next: Line, right: number): boolean => {
  const [first] = next.pieces;
  const letters = first.text.length || 1;
  const word = first.text.split(" ")[0].length;
  const width = ((first.right - first.left) / letters) * (word + 1);
  return last.right + width < right - last.size * 0.5;
};

/** Finds how far to the right the text can reach at a line, which is less beside a picture. */
const findRight = (lines: readonly Line[], index: number): number => {
  const line = lines[index];
  /** Gives the furthest end of lines set in the same size. */
  const furthest = (some: readonly Line[]) =>
    Math.max(
      ...some
        .filter((other) => Math.abs(other.size - line.size) < 1)
        .map((other) => other.right),
    );
  const all = furthest(lines);
  const near = furthest(lines.slice(Math.max(0, index - 3), index + 3));
  return near - line.left > (all - line.left) * 0.4 ? near : all;
};

/** Whether the lines before all end near the same edge, as beside a picture, where the text gets wider afterwards. */
const isFlush = (lines: readonly Line[]): boolean => {
  const ends = lines.slice(-4).map(({ right }) => right);
  return (
    ends.length > 2 &&
    Math.max(...ends) - Math.min(...ends) < lines[0].size * 3.5
  );
};

/** Puts lines that belong together into paragraphs. */
const makeParagraphs = (lines: readonly Line[]): Paragraph[] => {
  const paragraphs: Paragraph[] = [];
  const pitch = median(
    lines
      .slice(1)
      .map((line, index) => line.baseline - lines[index].baseline)
      .filter((step, index) => step < lines[index].size * 3.2),
  );
  lines.forEach((line, index) => {
    const text = joinPieces(line.pieces);
    const kind = line.pieces.every(({ mono }) => mono)
      ? "code"
      : splitWide(line, 2).length > 1
        ? "columns"
        : BULLET.test(text) || NUMBERED.test(text)
          ? "list"
          : "text";
    const last = lines[index - 1];
    const open = paragraphs.at(-1);
    const step = last ? line.baseline - last.baseline : 0;
    const isClose =
      last &&
      step < Math.max(pitch * 1.3, line.size * 1.2) &&
      step < line.size * 3.2;
    const isSame =
      last &&
      Math.abs(line.size - last.size) <= Math.max(0.6, line.size * 0.08);
    if (open && kind === "code" && open.kind === "code" && step < line.size * 3)
      open.lines.push(line);
    else if (
      open &&
      isClose &&
      isSame &&
      kind === "text" &&
      (open.kind === "text" || open.kind === "list") &&
      last.pieces.every(({ bold }) => bold) ===
        line.pieces.every(({ bold }) => bold)
    ) {
      if (
        isMeantBreak(last, line, findRight(lines, index)) &&
        !isFlush(open.lines)
      )
        paragraphs.push({ lines: [line], kind });
      else open.lines.push(line);
    } else paragraphs.push({ lines: [line], kind });
  });
  return paragraphs;
};

/** Joins the lines of a paragraph. A word that was split at the end of a line becomes whole again. */
export const joinLines = (lines: readonly string[]): string =>
  lines.reduce((text, line) => {
    if (!text) return line;
    if (/[\u00ad\u2010]$/.test(text)) return text.slice(0, -1) + line;
    if (/\p{Ll}-$/u.test(text) && /^\p{Ll}/u.test(line))
      return text.slice(0, -1) + line;
    // A capital or a digit shows that the hyphen belongs to the word.
    if (/[\p{L}\p{N}]-$/u.test(text)) return text + line;
    // Chinese and Japanese are written without spaces.
    const isDense =
      /[\u3000-\u9fff\uff00-\uffef]$/.test(text) &&
      /^[\u3000-\u9fff\uff00-\uffef]/.test(line);
    return isDense ? text + line : `${text} ${line}`;
  }, "");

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

/** Finds the size of the running text and the larger sizes of headings, over all pages. */
export const readSizes = (pages: readonly PageText[]) => {
  const letters = new Map<number, number>();
  for (const { layers } of pages)
    for (const { size, text } of layers[0]?.pieces ?? []) {
      const key = Math.round(size * 2) / 2;
      letters.set(key, (letters.get(key) ?? 0) + text.length);
    }
  const body =
    [...letters].sort((a, b) => b[1] - a[1]).map(([size]) => size)[0] ?? 0;
  const headings = [...letters.keys()]
    .filter((size) => size > body * 1.12)
    .sort((a, b) => b - a)
    // Sizes that hardly differ are the same level.
    .reduce<number[]>(
      (levels, size) =>
        levels.length && levels.at(-1)! - size < body * 0.08
          ? levels
          : [...levels, size],
      [],
    );
  return { body, headings };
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
    .filter(({ rows }) => rows.length > 1 && rows[0].length > 1);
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

/** What stands in the way of good text on some pages. */
export type TextCheck = {
  /** Pages without any text, which are scans or pictures. */
  empty: number[];
  /** Whether letters can't be told from their codes, so that copying gives nonsense. */
  garbled: boolean;
  /** Whether it is written in a font that shows Hindi for English letters. */
  legacyHindi: boolean;
};

/** Looks for pages without text and for letters that a file doesn't explain. */
export const checkText = (pages: readonly NumberedPage[]): TextCheck => {
  let [letters, strange] = [0, 0];
  let sample = "";
  for (const { text } of pages)
    for (const { pieces } of text.layers)
      for (const piece of pieces) {
        letters += piece.text.length;
        strange += piece.text.replace(
          /[^\u0000-\u0008\u000e-\u001f\ufffd\ue000-\uefff]/g,
          "",
        ).length;
        if (sample.length < 5000) sample += ` ${piece.text}`;
      }
  // Kruti Dev writes these common words, such as "hai", "ke" and "mein", with these English letters.
  const hindi = sample.match(
    /(?:^|\s)(?:gS|ds|dk|dh|esa|vkSj|ls|dks|fd|ugha|ij)(?=\s|$)/g,
  );
  return {
    empty: pages
      .filter(({ text }) => !text.layers.length)
      .map(({ page }) => page),
    garbled: letters > 0 && strange / letters > 0.05,
    legacyHindi:
      (hindi?.length ?? 0) > Math.max(5, sample.split(/\s+/).length * 0.04),
  };
};
