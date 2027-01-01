import {
  joinPieces,
  makeLines,
  median,
  splitWide,
  type Line,
  type PageText,
  type Piece,
} from "./page-text";

/** A page with its number in the file, counted from 0. */
export type NumberedPage = { page: number; text: PageText };

/** Marks in front of the entries of a list. The last part stands for signs of symbol fonts such as Wingdings, which have no letter of their own. */
export const BULLET =
  /^(?:[•◦▪▫‣·●○■□◆➢➤✓✔–—*-](?=\s|$)|[\uf000-\uf0ff]{1,2}(?![\ue000-\uf8ff]))\s*/;
export const NUMBERED =
  /^(?:\(?\d{1,3}(?:\.\d{1,3})*[.)]|\(?(?:[a-z]|[ivx]{2,5})[.)])\s+/i;

/** Makes lines comparable that differ only in a number, such as a page number. */
const patternOf = (line: Line): string =>
  joinPieces(line.pieces).replace(/\d+/g, "#").replace(/\s+/g, " ").trim();

/** Finds the lines at the top and bottom that come back on most pages. */
export const findRepeats = (
  pages: readonly PageText[],
  /** Fewest pages that count as most. */
  least = 3,
): Set<string> => {
  const seen = new Map<string, number>();
  for (const { layers } of pages)
    for (const key of new Set(edgeLines(layers[0]?.pieces ?? []).map(keyOf)))
      seen.set(key, (seen.get(key) ?? 0) + 1);
  const enough = Math.max(least, pages.length * 0.5);
  return new Set(
    [...seen].filter(([, count]) => count >= enough).map(([key]) => key),
  );
};

/** Gives the first and last three lines of a page, where headers and footers are. */
export const edgeLines = (pieces: readonly Piece[]): Line[] => {
  const lines = makeLines(pieces);
  return [...new Set([...lines.slice(0, 3), ...lines.slice(-3)])];
};

/** Names a line by its words and its height on the page. */
export const keyOf = (line: Line): string =>
  `${Math.round(line.baseline / 6)}:${patternOf(line)}`;

/** Takes repeated headers and footers off a page. */
export const withoutRepeats = (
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

/** Lines that belong together, and what they are. */
export type Paragraph = {
  lines: Line[];
  kind: "text" | "columns" | "list" | "code";
};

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
  const around = lines.slice(Math.max(0, index - 3), index + 3);
  const near = furthest(around);
  // Short lines of their own end anywhere, but text beside a picture ends near one edge.
  const full = around.filter(({ right }) => right > near - line.size * 3.5);
  return full.length > 2 && near - line.left > (all - line.left) * 0.4
    ? near
    : all;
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
export const makeParagraphs = (lines: readonly Line[]): Paragraph[] => {
  const paragraphs: Paragraph[] = [];
  const pitch = median(
    lines
      .slice(1)
      .map((line, index) => line.baseline - lines[index].baseline)
      .filter((step, index) => step < lines[index].size * 3.2),
  );
  lines.forEach((line, index) => {
    const text = joinPieces(line.pieces);
    const groups = splitWide(line, 2);
    const mark = `${joinPieces(groups[0])} `;
    // The mark of an entry may stand far in front of its text.
    const isEntry =
      groups.length === 2 &&
      [BULLET, NUMBERED].some((sign) => mark.replace(sign, "") === "");
    const kind = line.pieces.every(({ mono }) => mono)
      ? "code"
      : groups.length > 1 && !isEntry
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

/** Whether rows are only a list, with a dot or number in front of each entry. */
export const isListTable = (rows: readonly string[][]): boolean => {
  const filled = rows.map((row) => row.filter(Boolean));
  // What is left of the first cell without its mark, if it has one.
  const rests = filled.flatMap(([mark = ""]) => {
    const sign = [BULLET, NUMBERED].find((each) => each.test(`${mark} `));
    return sign ? [`${mark} `.replace(sign, "")] : [];
  });
  return (
    rests.length === rows.length &&
    // In a nested list, a column can begin inside the words of another level.
    rests.filter((rest) => !rest).length >= rows.length * 0.75 &&
    // Further cells in most rows make it a table with numbered rows.
    filled.filter(({ length }) => length < 3).length >= rows.length * 0.75
  );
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
    // In Hindi, every lost letter spoils a word, even in a file that is mostly English.
    garbled: strange > (/[\u0900-\u0d7f]/.test(sample) ? 0 : letters * 0.05),
    legacyHindi:
      (hindi?.length ?? 0) > Math.max(5, sample.split(/\s+/).length * 0.04),
  };
};
