import { isVisualOrder, toLogicalOrder } from "../_kit/devanagari";
import {
  isApart,
  joinPieces,
  makeLines,
  median,
  RAISED,
  readingOrder,
  slicePiece,
  splitWide,
  type Area,
  type Line,
  type PageText,
  type Piece,
} from "../_kit/page-text";
import {
  BULLET,
  edgeLines,
  findRepeats,
  isListTable,
  keyOf,
  makeParagraphs,
  NUMBERED,
  readSizes,
  withoutRepeats,
  type NumberedPage,
  type Paragraph,
} from "../_kit/paragraphs";
import { findCuts, findPageTables, isFigure, readTable } from "../_kit/tables";

/** Text with one look. */
export type Run = {
  text: string;
  size: number;
  font: string;
  bold?: boolean;
  italic?: boolean;
  link?: string;
  /** Raised or lowered, as in a footnote mark or a formula. */
  shift?: "up" | "down";
  /** Stands for a number that Word counts by itself. */
  field?: "page" | "total";
};

export type TabStop = { at: number; isRight: boolean };

export type TextBlock = {
  kind: "text";
  /** Text, with "\t" where it jumps to the next tab stop. */
  runs: Run[];
  /** Level of a heading, from 1. */
  level?: number;
  /** An entry of a list with dots. Entries with numbers keep the number as text. */
  bullet?: boolean;
  align: "left" | "center" | "right" | "justify";
  isRtl?: boolean;
  /** Distance of the text from the left edge of the page, and of the first line from there. */
  indent: number;
  first: number;
  /** Empty space above. */
  before: number;
  /** Distance between lines. */
  pitch: number;
  tabs: TabStop[];
};

export type TableBlock = {
  kind: "table";
  left: number;
  widths: number[];
  rows: { text: string; bold: boolean; isRight: boolean }[][];
  size: number;
  font: string;
  /** Whether lines were drawn around the cells. */
  isFramed: boolean;
  rowHeight: number;
  before: number;
};

export type PictureBlock = {
  kind: "picture";
  /** Page of the PDF, counted from 0, and the part of it to cut out. */
  page: number;
  area: Area;
  /** Whether it is a page without any text. */
  isPage?: boolean;
  /** The picture itself, once it has been cut out. */
  jpeg?: Uint8Array;
  before: number;
};

export type Block = TextBlock | TableBlock | PictureBlock;

/** White edges in points. */
export type Margins = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};

/** Pages of one size that follow each other. */
export type Part = {
  width: number;
  height: number;
  margins: Margins;
  /** Distance of the header from the top and of the footer from the bottom. */
  header: number;
  footer: number;
  pages: Block[][];
};

export type Plan = {
  parts: Part[];
  header: TextBlock[];
  footer: TextBlock[];
  /** Whether the first page goes without them. */
  isFirstBare: boolean;
  /** Number of the first page as printed. */
  start: number;
  /** Whether every page of the PDF starts a new page in Word. */
  keepPages: boolean;
  body: { size: number; font: string };
  isHindi: boolean;
};

export type PlanOptions = { keepPages: boolean };

/** Font families that are common in documents, with the names Word knows them by. */
const FAMILIES: readonly [RegExp, string][] = [
  [/arialnarrow/, "Arial Narrow"],
  [/arial|helvetica|liberationsans|nimbussan/, "Arial"],
  [
    /timesnewroman|^times|liberationserif|nimbusrom|^cmr|^sfrm/,
    "Times New Roman",
  ],
  [/courier|liberationmono|nimbusmon/, "Courier New"],
  [/calibri|carlito/, "Calibri"],
  [/cambria|caladea/, "Cambria"],
  [/georgia/, "Georgia"],
  [/verdana|dejavusans(?!mono)/, "Verdana"],
  [/tahoma/, "Tahoma"],
  [/trebuchet/, "Trebuchet MS"],
  [/garamond/, "Garamond"],
  [/bookantiqua|palatino/, "Book Antiqua"],
  [/bookman/, "Bookman Old Style"],
  [/centurygothic/, "Century Gothic"],
  [/centuryschool|newcentury/, "Century Schoolbook"],
  [/consolas/, "Consolas"],
  [/segoeui/, "Segoe UI"],
  [/aptos/, "Aptos"],
  [/roboto(?!mono|slab)/, "Roboto"],
  [/opensans/, "Open Sans"],
  [/lato/, "Lato"],
  [/montserrat/, "Montserrat"],
  [/poppins/, "Poppins"],
  [/^inter/, "Inter"],
];

/** Finds the font that Word should use for a piece of text. */
export const fontOf = ({ font = "", mono, serif }: Partial<Piece>): string => {
  const name = font
    .replace(/^[A-Z]{6}\+/, "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
  const known = FAMILIES.find(([pattern]) => pattern.test(name));
  if (known) return known[1];
  if (mono) return "Courier New";
  return serif ? "Times New Roman" : "Arial";
};

/** Whether two runs look the same. */
const isAlike = (a: Run, b: Run): boolean =>
  a.size === b.size &&
  a.font === b.font &&
  Boolean(a.bold) === Boolean(b.bold) &&
  Boolean(a.italic) === Boolean(b.italic) &&
  a.link === b.link &&
  a.shift === b.shift &&
  a.field === b.field;

/** Adds text to runs, joining it to the last one if it looks the same. */
const addRun = (runs: Run[], run: Run): void => {
  const last = runs.at(-1);
  if (last && isAlike(last, run)) last.text += run.text;
  else if (run.text) runs.push({ ...run });
};

/** Says whether a piece is raised or lowered against its line. */
const shiftOf = (piece: Piece, line: Line): Run["shift"] => {
  if (piece.size > line.size * RAISED) return undefined;
  const offset = piece.baseline - line.baseline;
  if (offset < -line.size * 0.15) return "up";
  return offset > line.size * 0.05 ? "down" : undefined;
};

/** Gives the look of a piece. */
const lookOf = (piece: Piece, line: Line): Omit<Run, "text"> => {
  const shift = shiftOf(piece, line);
  return {
    // Word makes raised letters smaller by itself.
    size: Math.round((shift ? line.size : piece.size) * 2) / 2,
    font: fontOf(piece),
    ...(piece.bold && { bold: true }),
    ...(piece.italic && { italic: true }),
    ...(piece.link && { link: piece.link }),
    ...(shift && { shift }),
  };
};

/** Turns pieces of a line into runs, with spaces between words. */
const toRuns = (pieces: readonly Piece[], line: Line): Run[] => {
  const runs: Run[] = [];
  pieces.forEach((piece, index) => {
    const last = pieces[index - 1];
    const run = runs.at(-1);
    if (last && run && isApart(last, piece) && !/\s$/.test(run.text))
      run.text += " ";
    addRun(runs, { ...lookOf(piece, line), text: piece.text });
  });
  return runs;
};

/** Joins the lines of a paragraph. A word that was split at the end of a line becomes whole again. */
export const joinRuns = (lines: readonly Run[][]): Run[] => {
  const runs: Run[] = [];
  for (const line of lines) {
    const last = runs.at(-1);
    const [next] = line;
    if (last && next) {
      const [before, after] = [last.text, next.text];
      const isSplit =
        /[\u00ad\u2010]$/.test(before) ||
        (/\p{Ll}-$/u.test(before) && /^\p{Ll}/u.test(after));
      const isDense =
        /[\u3000-\u9fff\uff00-\uffef]$/.test(before) &&
        /^[\u3000-\u9fff\uff00-\uffef]/.test(after);
      if (isSplit) last.text = before.slice(0, -1);
      else if (
        !isDense &&
        !/[\p{L}\p{N}]-$/u.test(before) &&
        !/\s$/.test(before)
      )
        last.text += " ";
    }
    for (const run of line) addRun(runs, run);
  }
  return runs.filter(({ text }) => text);
};

/** Left and right edge of a column of text. */
type Edges = { left: number; right: number };

/** Largest difference between edges, in points, that still count as the same. */
const NEAR = 2.5;

/** Finds out how the lines of a paragraph are aligned between the edges of the text. */
export const findAlign = (
  lines: readonly Pick<Line, "left" | "right">[],
  { left, right }: Edges,
): TextBlock["align"] => {
  const width = right - left;
  /** Gives how far values lie apart. */
  const spread = (values: readonly number[]) =>
    Math.max(...values) - Math.min(...values);
  const lefts = lines.map((line) => line.left);
  const rights = lines.map((line) => line.right);
  const middles = lines.map((line) => (line.left + line.right) / 2);
  const offset = Math.abs(middles[0] - (left + right) / 2);
  if (lines.length === 1) {
    const [from, to] = [lefts[0] - left, right - rights[0]];
    if (offset < NEAR && from > width * 0.06) return "center";
    return Math.abs(to) < NEAR && from > width * 0.4 ? "right" : "left";
  }
  if (spread(middles) < NEAR && spread(lefts) > NEAR && offset < width * 0.1)
    return "center";
  const full = rights.slice(0, -1);
  if (spread(lefts.slice(1)) < NEAR) {
    const isEven =
      spread(full) < NEAR && full.every((end) => Math.abs(end - right) < NEAR);
    return isEven && lines.length > 2 ? "justify" : "left";
  }
  return spread(rights) < NEAR ? "right" : "left";
};

/** Fewest letters of a heading's size and longest text, compared with the body text. */
const HEADING = { size: 1.12, letters: 200 };

/** Turns the first mark of a list entry into runs, and finds where its text starts. */
const splitMark = (
  line: Line,
): { mark: Piece[]; rest: Piece[]; at: number } | undefined => {
  const text = joinPieces(line.pieces);
  const found = BULLET.exec(text) ?? NUMBERED.exec(text);
  if (!found) return undefined;
  const mark: Piece[] = [];
  const rest = [...line.pieces];
  let open = found[0].trim().length;
  while (open > 0 && rest.length) {
    const piece = rest.shift()!;
    if (piece.text.length <= open) {
      mark.push(piece);
      open -= piece.text.length;
      // A space between two parts of the mark isn't a letter of either.
      if (open > 0 && text.charAt(found[0].trim().length - open) === " ")
        open -= 1;
      continue;
    }
    const start = piece.text.slice(open).search(/\S/) + open;
    mark.push(slicePiece(piece, 0, open));
    rest.unshift(slicePiece(piece, start, piece.text.length));
    open = 0;
  }
  return rest.length ? { mark, rest, at: rest[0].left } : undefined;
};

type Context = {
  edges: Edges;
  sizes: ReturnType<typeof readSizes>;
  /** Distance between lines of the running text. */
  pitch: number;
};

/** Turns a paragraph into a block, or into one for each line where line breaks matter. */
const toBlocks = (
  { lines, kind }: Paragraph,
  { edges, sizes, pitch: usual }: Context,
): (TextBlock & { top: number; bottom: number })[] => {
  if (kind === "code" && lines.length > 1)
    return lines.flatMap((line) =>
      toBlocks({ lines: [line], kind }, { edges, sizes, pitch: usual }),
    );
  const [first] = lines;
  const last = lines.at(-1)!;
  const pitch =
    lines.length > 1
      ? (last.baseline - first.baseline) / (lines.length - 1)
      : Math.min(Math.max(usual, first.size), first.size * 1.25);
  const place = {
    top: first.baseline - pitch * 0.8,
    bottom: last.baseline + pitch * 0.2,
  };
  const rtl = first.pieces.filter((piece) => piece.rtl).length;
  const isRtl = rtl > first.pieces.length / 2;
  const base = {
    kind: "text" as const,
    before: 0,
    pitch,
    tabs: [] as TabStop[],
    ...(isRtl && { isRtl }),
    ...place,
  };
  if (kind === "columns") {
    const groups = splitWide(first, 2);
    const runs: Run[] = [];
    const tabs: TabStop[] = [];
    groups.forEach((group, index) => {
      const own = toRuns(group, first);
      const [from, to] = [group[0].left, group.at(-1)!.right];
      if (index) {
        const isRight =
          Math.abs(to - edges.right) < NEAR || isFigure(joinPieces(group));
        tabs.push({ at: isRight ? to : from, isRight });
        own[0].text = `\t${own[0].text}`;
      }
      for (const run of own) addRun(runs, run);
    });
    return [
      { ...base, runs, tabs, align: "left", indent: first.left, first: 0 },
    ];
  }
  const entry = kind === "list" ? splitMark(first) : undefined;
  if (entry) {
    const isBullet = BULLET.test(`${joinPieces(entry.mark)} `);
    const mark = toRuns(entry.mark, first);
    const text = joinRuns([
      toRuns(entry.rest, first),
      ...lines.slice(1).map((line) => toRuns(line.pieces, line)),
    ]);
    const runs: Run[] = isBullet ? [] : mark;
    if (!isBullet && text[0]) text[0].text = `\t${text[0].text}`;
    for (const run of text) addRun(runs, run);
    // Later lines may start below the mark instead of below the text.
    const indent = lines[1]?.left ?? entry.at;
    return [
      {
        ...base,
        runs,
        ...(isBullet && { bullet: true }),
        align: "left",
        indent: isBullet ? entry.at : indent,
        first: first.left - (isBullet ? entry.at : indent),
        tabs: isBullet ? [] : [{ at: entry.at, isRight: false }],
      },
    ];
  }
  const runs = joinRuns(lines.map((line) => toRuns(line.pieces, line)));
  const text = runs.map((run) => run.text).join("");
  const isHeading =
    kind === "text" &&
    first.size > sizes.body * HEADING.size &&
    text.length < HEADING.letters &&
    /[\p{L}\p{N}]/u.test(text);
  const level = sizes.headings.findIndex(
    (size) => first.size > size - sizes.body * 0.08,
  );
  const align = isRtl ? "left" : findAlign(lines, edges);
  const rest = lines.slice(1).map((line) => line.left);
  const indent = Math.min(...(rest.length ? rest : [first.left]));
  return [
    {
      ...base,
      runs,
      ...(isHeading && { level: Math.min(level < 0 ? 4 : level + 1, 4) }),
      align,
      // A paragraph in the middle has no indent of its own.
      indent: align === "left" || align === "justify" ? indent : edges.left,
      first: align === "left" || align === "justify" ? first.left - indent : 0,
    },
  ];
};

/** Reads the tables of a page as blocks. */
const readTables = (text: PageText, pieces: readonly Piece[]) =>
  findPageTables({ ...text, layers: [{ angle: 0, pieces: [...pieces] }] }, 0)
    .map((block) => {
      const cuts = findCuts([block]);
      const rows = readTable({ blocks: [block] }, cuts);
      const lines = block.lines;
      const [left, right] = [
        Math.min(...lines.map((line) => line.left)),
        Math.max(...lines.map((line) => line.right)),
      ];
      // Frames reach a little further than the text in them.
      const frame = block.across.filter(
        ({ from, to }) =>
          from > left - (right - left) * 0.5 &&
          to < right + (right - left) * 0.5,
      );
      const start = Math.min(left - 4, ...frame.map(({ from }) => from));
      const end = Math.max(right + 4, ...frame.map(({ to }) => to));
      const edges = [start, ...cuts, end];
      const isRight = edges.slice(1).map((_, column) => {
        const cells = rows
          .slice(1)
          .map((row) => row[column])
          .filter(Boolean);
        return (
          cells.length > 0 && cells.filter(isFigure).length > cells.length * 0.7
        );
      });
      const isBold = lines[0].pieces.every(({ bold }) => bold);
      const [{ pieces: own }] = lines;
      return {
        kind: "table" as const,
        left: start,
        widths: edges.slice(1).map((edge, index) => edge - edges[index]),
        rows: rows.map((row, at) =>
          row.map((cell, column) => ({
            text: cell,
            bold: at === 0 && isBold,
            isRight: isRight[column],
          })),
        ),
        size: Math.round(median(lines.map((line) => line.size)) * 2) / 2,
        font: fontOf(own[0]),
        isFramed: block.down.length > 1 || block.across.length > 2,
        rowHeight: (block.bottom - block.top) / rows.length,
        before: 0,
        top: block.top,
        bottom: block.bottom,
        right: end,
        lines,
      };
    })
    .filter(
      ({ rows }) =>
        rows.length > 1 &&
        rows[0].length > 1 &&
        !isListTable(rows.map((row) => row.map(({ text: cell }) => cell))),
    );

/** Whether a piece lies inside an area. */
const isInside = (piece: Piece, area: Area): boolean => {
  const middle = (piece.left + piece.right) / 2;
  const height = piece.baseline - piece.size * 0.3;
  return (
    middle > area.left &&
    middle < area.right &&
    height > area.top &&
    height < area.bottom
  );
};

/** Joins pictures that touch, since some programs cut one into strips. */
const joinAreas = (areas: readonly Area[]): Area[] => {
  const joined: Area[] = [];
  for (const area of areas) {
    let open = { ...area };
    for (let index = joined.length - 1; index >= 0; index -= 1) {
      const other = joined[index];
      const isTouching =
        other.left <= open.right + 1 &&
        other.right >= open.left - 1 &&
        other.top <= open.bottom + 1 &&
        other.bottom >= open.top - 1;
      if (!isTouching) continue;
      joined.splice(index, 1);
      open = {
        left: Math.min(open.left, other.left),
        right: Math.max(open.right, other.right),
        top: Math.min(open.top, other.top),
        bottom: Math.max(open.bottom, other.bottom),
      };
      // The larger area may now touch others that were passed before.
      index = joined.length;
    }
    joined.push(open);
  }
  return joined;
};

/** Letters on a picture from which it counts as the background of text. */
const BACKGROUND = 60;

/** Chooses the pictures of a page that are worth keeping, and drops the text that is a part of them. */
export const pickPictures = (
  { width, height, pictures = [] }: PageText,
  pieces: readonly Piece[],
): { areas: Area[]; pieces: Piece[] } => {
  const inPage = pictures
    .map((area) => ({
      left: Math.max(0, area.left),
      right: Math.min(width, area.right),
      top: Math.max(0, area.top),
      bottom: Math.min(height, area.bottom),
    }))
    .filter((area) => area.right > area.left && area.bottom > area.top);
  /** Counts the letters that lie on an area. */
  const letters = (area: Area) =>
    pieces
      .filter((piece) => isInside(piece, area))
      .reduce((sum, { text }) => sum + text.length, 0);
  const areas = joinAreas(
    inPage.filter((area) => letters(area) < BACKGROUND),
  ).filter(
    (area) =>
      area.right - area.left > 8 &&
      area.bottom - area.top > 8 &&
      letters(area) < BACKGROUND,
  );
  return {
    areas,
    pieces: pieces.filter(
      (piece) => !areas.some((area) => isInside(piece, area)),
    ),
  };
};

type Placed = Block & { top: number; bottom: number };

/** Puts everything on a page in order, from the top down. */
const readBlocks = (
  text: PageText,
  page: number,
  main: readonly Piece[],
  { edges, sizes, pitch }: Context,
): Placed[] => {
  const { areas, pieces } = pickPictures(text, main);
  const tables = readTables(text, pieces);
  const free = pieces.filter(
    (piece) =>
      !tables.some(
        ({ top, bottom, left, right }) =>
          piece.baseline > top &&
          piece.baseline < bottom &&
          piece.left >= left - 1 &&
          piece.right <= right + 1,
      ),
  );
  const width = edges.right - edges.left;
  const blocks = readingOrder(free).flatMap((part): Placed[] => {
    const lines = makeLines(part);
    const [left, right] = [
      Math.min(...lines.map((line) => line.left)),
      Math.max(...lines.map((line) => line.right)),
    ];
    // Columns become one column, so their text moves to the left edge.
    const isColumn = part.length < free.length && right - left < width * 0.62;
    const own = isColumn ? { left, right } : edges;
    const shift = isColumn ? left - edges.left : 0;
    return makeParagraphs(lines).flatMap((paragraph) =>
      toBlocks(paragraph, { edges: own, sizes, pitch }).map((block) => ({
        ...block,
        indent: block.indent - shift,
        tabs: block.tabs.map((tab) => ({ ...tab, at: tab.at - shift })),
      })),
    );
  });
  /** Puts a table or picture before the first block that starts below its middle. */
  const insert = (block: Placed) => {
    const middle = (block.top + block.bottom) / 2;
    const at = blocks.findIndex(({ top }) => top > middle);
    blocks.splice(at < 0 ? blocks.length : at, 0, block);
  };
  for (const table of tables) insert(table);
  for (const area of areas)
    insert({
      kind: "picture",
      page,
      area,
      before: 0,
      top: area.top,
      bottom: area.bottom,
    });
  return blocks;
};

/** Largest empty space that is kept above a block. */
const MOST_SPACE = 400;

/** Works out the empty space above each block, and takes the places away. */
const setSpaces = (blocks: readonly Placed[], top: number): Block[] => {
  let end = top;
  return blocks.map((placed) => {
    const { top: from, bottom: to, ...block } = placed;
    const gap = from - end;
    // Side by side, or back at the top of the next column.
    const space = gap < -4 ? 6 : Math.min(MOST_SPACE, Math.max(0, gap));
    // Large gaps give a little away, since other fonts can make the text above longer.
    const before = space > 40 ? space - 10 : space;
    end = to;
    return { ...block, before };
  });
};

/** Leaves out repeated lines whose numbers differ in another way than page numbers do, such as those of invoices, since a header can't show them. */
const dropUneven = (
  pages: readonly PageText[],
  repeats: ReadonlySet<string>,
): Set<string> => {
  const seen = new Map<string, Set<string>>();
  pages.forEach(({ layers }, page) => {
    for (const line of edgeLines(layers[0]?.pieces ?? [])) {
      const key = keyOf(line);
      const known = seen.get(key) ?? new Set();
      const numbers = joinPieces(line.pieces).match(/\d+/g) ?? [];
      // A number either stays the same or grows with the pages.
      if (!seen.has(key))
        numbers.forEach((number, index) => {
          known.add(`${index}=${number}`);
          known.add(`${index}+${Number(number) - page}`);
        });
      else
        for (const entry of [...known]) {
          if (entry === "uneven") continue;
          const [, index, kind, value] = /^(\d+)([=+])(-?\d+)$/.exec(entry)!;
          const number = numbers[Number(index)];
          const is = kind === "=" ? number : String(Number(number) - page);
          if (is !== value) known.delete(entry);
        }
      if (
        numbers.some(
          (_, at) =>
            ![...known].some(
              (entry) =>
                entry.startsWith(`${at}=`) || entry.startsWith(`${at}+`),
            ),
        )
      )
        known.add("uneven");
      seen.set(key, known);
    }
  });
  return new Set([...repeats].filter((key) => !seen.get(key)?.has("uneven")));
};

/** Finds numbers in a repeated line that count the pages, by comparing two pages. */
const findCounter = (
  a: { page: number; text: string },
  b: { page: number; text: string } | undefined,
): { index: number; start: number } | undefined => {
  if (!b) return undefined;
  const [first, second] = [a, b].map(({ text }) =>
    [...text.matchAll(/\d+/g)].map(([number]) => Number(number)),
  );
  const index = first.findIndex(
    (number, at) => second[at] - number === b.page - a.page,
  );
  return index < 0 ? undefined : { index, start: first[index] - a.page };
};

/** Turns one number of a line into a field that Word fills in. */
const putField = (
  runs: readonly Run[],
  index: number,
  field: Run["field"],
): Run[] => {
  let seen = 0;
  return runs.flatMap((run) => {
    const parts: Run[] = [];
    let at = 0;
    for (const match of run.field ? [] : run.text.matchAll(/\d+/g)) {
      if (seen === index) {
        parts.push(
          { ...run, text: run.text.slice(at, match.index) },
          { ...run, text: match[0], field },
        );
        at = match.index + match[0].length;
      }
      seen += 1;
    }
    parts.push({ ...run, text: run.text.slice(at) });
    return parts.filter(({ text }) => text);
  });
};

/** Reads lines that come back on most pages as a header and a footer. */
const readEdges = (
  pages: readonly PageText[],
  repeats: ReadonlySet<string>,
  context: Context,
) => {
  const found = pages.map((text) =>
    edgeLines(text.layers[0]?.pieces ?? []).filter((line) =>
      repeats.has(keyOf(line)),
    ),
  );
  const most = Math.max(0, ...found.map(({ length }) => length));
  const page = found.findIndex((lines) => lines.length === most && most > 0);
  const empty = {
    header: [] as TextBlock[],
    footer: [] as TextBlock[],
    start: 1,
    top: 36,
    bottom: 36,
    isFirstBare: false,
  };
  if (page < 0) return empty;
  let start = 1;
  const { height } = pages[page];
  const lines = found[page]
    .toSorted((a, b) => a.baseline - b.baseline)
    .map((line) => {
      const key = keyOf(line);
      const text = joinPieces(line.pieces);
      const other = found.findIndex(
        (some, at) => at > page && some.some((next) => keyOf(next) === key),
      );
      const twin = found[other]?.find((next) => keyOf(next) === key);
      const counter = findCounter(
        { page, text },
        twin && { page: other, text: joinPieces(twin.pieces) },
      );
      const isWide = splitWide(line, 2).length > 1;
      const [block] = toBlocks(
        { lines: [line], kind: isWide ? "columns" : "text" },
        context,
      );
      if (counter) {
        start = counter.start;
        const numbers = [...text.matchAll(/\d+/g)].map(([n]) => Number(n));
        const total = numbers.findIndex(
          (number, at) =>
            at > counter.index && number === pages.length + start - 1,
        );
        if (total >= 0) block.runs = putField(block.runs, total, "total");
        block.runs = putField(block.runs, counter.index, "page");
      }
      delete block.level;
      return block;
    });
  const [above, below] = [
    lines.filter(({ top }) => top < height / 2),
    lines.filter(({ top }) => top >= height / 2),
  ];
  return {
    header: setSpaces(above, above[0]?.top ?? 0) as TextBlock[],
    footer: setSpaces(below, below[0]?.top ?? 0) as TextBlock[],
    start,
    top: above.length ? above[0].top : 36,
    bottom: below.length ? height - below.at(-1)!.bottom : 36,
    isFirstBare: page > 0 && !found[0].length,
  };
};

/** Whether a paragraph goes on after the end of a page. */
const goesOn = (before: Block | undefined, next: Block | undefined): boolean =>
  before?.kind === "text" &&
  next?.kind === "text" &&
  !before.level &&
  !next.level &&
  !next.bullet &&
  !next.tabs.length &&
  !/[.!?:;"'”’)\]।]\s*$/.test(before.runs.at(-1)?.text ?? ".") &&
  /^\p{Ll}/u.test(next.runs[0]?.text ?? "");

/** Joins paragraphs that were cut by the end of a page, for one running text. */
const joinPages = (pages: readonly Block[][], usual: number): Block[][] => {
  const joined: Block[] = [];
  for (const blocks of pages)
    blocks.forEach((block, index) => {
      const last = joined.at(-1);
      if (
        index === 0 &&
        last?.kind === "text" &&
        block.kind === "text" &&
        goesOn(last, block)
      ) {
        last.runs = joinRuns([last.runs, block.runs]);
        return;
      }
      joined.push({
        ...block,
        before: Math.min(index === 0 ? usual : block.before, usual * 4),
      });
    });
  return [joined];
};

/** Puts letters into the right order and takes out what a Word file can't hold. */
const cleanText = (text: string, isDrawn: boolean): string => {
  const clean = text
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
    .normalize("NFC");
  return isDrawn ? toLogicalOrder(clean) : clean;
};

/** Turns the text of pages into headings, paragraphs, lists, tables and pictures for a Word document. */
export const makePlan = (
  chosen: readonly NumberedPage[],
  { keepPages }: PlanOptions,
): Plan => {
  const pages = chosen.map(({ text }) => text);
  const repeats =
    pages.length > 1
      ? dropUneven(pages, findRepeats(pages, 2))
      : new Set<string>();
  const sizes = readSizes(pages);
  const mains = pages.map(({ layers }) => {
    const main = layers.find(({ angle }) => angle === 0);
    return withoutRepeats(main?.pieces ?? [], repeats);
  });
  const allLines = mains.map(makeLines);
  const steps = allLines.flatMap((lines) =>
    lines
      .slice(1)
      .map((line, index) => line.baseline - lines[index].baseline)
      .filter((step, index) => step < lines[index].size * 2.2),
  );
  const pitch = median(steps) || sizes.body * 1.2 || 14;
  const letters = new Map<string, number>();
  for (const piece of mains.flat()) {
    const font = fontOf(piece);
    letters.set(font, (letters.get(font) ?? 0) + piece.text.length);
  }
  const body = {
    size: sizes.body || 11,
    font: [...letters].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Arial",
  };

  const groups: { from: number; to: number }[] = [];
  pages.forEach(({ width, height }, page) => {
    const last = groups.at(-1);
    const same = last && pages[last.from];
    if (
      same &&
      Math.abs(same.width - width) < 3 &&
      Math.abs(same.height - height) < 3
    )
      last.to = page;
    else groups.push({ from: page, to: page });
  });

  let edgesOfAll: ReturnType<typeof readEdges> | undefined;
  const parts = groups.map(({ from, to }): Part => {
    const { width, height } = pages[from];
    const own = pages.slice(from, to + 1);
    const texts = own.flatMap((_, index) => mains[from + index]);
    const inPage = texts.filter(
      (piece) => piece.left >= 0 && piece.right <= width,
    );
    const isEmpty = !inPage.length;
    const edges = isEmpty
      ? { left: 36, right: width - 36 }
      : {
          left: Math.min(
            width * 0.4,
            Math.max(12, Math.min(...inPage.map((piece) => piece.left))),
          ),
          right: Math.max(
            width * 0.6,
            Math.min(width - 12, Math.max(...inPage.map((p) => p.right))),
          ),
        };
    const context = { edges, sizes, pitch };
    edgesOfAll ??= readEdges(pages, repeats, context);
    const placed = own.map((text, index): Placed[] => {
      // Without text there may still be a scan or a drawing, which only shows when the page is drawn.
      if (!text.layers.length)
        return [
          {
            kind: "picture",
            page: chosen[from + index].page,
            area: { left: 0, top: 0, right: width, bottom: height },
            isPage: true,
            before: 0,
            top: 36,
            bottom: height - 36,
          },
        ];
      const blocks = readBlocks(
        text,
        chosen[from + index].page,
        mains[from + index],
        context,
      );
      // Text that runs in another direction comes last, as plain paragraphs.
      const turned = text.layers
        .filter(({ angle }) => angle !== 0)
        .flatMap(({ pieces }) =>
          makeParagraphs(makeLines(pieces)).flatMap((paragraph) =>
            toBlocks(paragraph, {
              ...context,
              edges: { left: 0, right: 0 },
            }).map((block) => ({
              ...block,
              align: "left" as const,
              indent: edges.left,
              first: 0,
              tabs: [],
              top: height,
              bottom: height,
            })),
          ),
        );
      return [...blocks, ...turned];
    });
    const tops = placed.flatMap((blocks) => (blocks[0] ? blocks[0].top : []));
    const ends = placed.flatMap((blocks) =>
      blocks.length
        ? Math.max(...blocks.map(({ bottom }) => Math.min(bottom, height)))
        : [],
    );
    const top = Math.max(18, Math.min(height * 0.4, ...tops));
    const space = height - Math.max(height * 0.6, ...ends);
    return {
      width,
      height,
      margins: {
        left: edges.left,
        right: width - edges.right,
        top,
        // Other fonts can make a page a little longer, so it gets some room.
        bottom: Math.max(18, Math.min(space - 36, 72)),
      },
      header: Math.min(top, edgesOfAll.top),
      footer: Math.max(12, edgesOfAll.bottom),
      pages: placed.map((blocks) => setSpaces(blocks, top)),
    };
  });

  const { header = [], footer = [], start = 1 } = edgesOfAll ?? {};
  const all = [
    ...parts.flatMap((part) => part.pages.flat()),
    ...header,
    ...footer,
  ];
  const sample = all
    .flatMap((block) =>
      block.kind === "text"
        ? block.runs.map(({ text }) => text)
        : block.kind === "table"
          ? block.rows.flat().map(({ text }) => text)
          : [],
    )
    .join(" ");
  const isDrawn = isVisualOrder(sample);
  for (const block of all) {
    if (block.kind === "text")
      for (const run of block.runs) run.text = cleanText(run.text, isDrawn);
    else if (block.kind === "table")
      for (const cell of block.rows.flat())
        cell.text = cleanText(cell.text, isDrawn);
  }
  return {
    parts: keepPages
      ? parts
      : parts.map((part) => ({
          ...part,
          pages: joinPages(part.pages, pitch * 0.6),
        })),
    header,
    footer,
    isFirstBare: Boolean(edgesOfAll?.isFirstBare),
    start,
    keepPages,
    body,
    isHindi: /[\u0900-\u097f]/.test(sample),
  };
};
