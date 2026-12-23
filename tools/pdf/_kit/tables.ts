import {
  gapBetween,
  joinPieces,
  makeLines,
  median,
  readingOrder,
  splitPiece,
  splitWide,
  type Line,
  type PageText,
  type Piece,
  type Rule,
} from "./page-text";

/** Gap, in letter sizes, above which neighbours on a line are taken for two cells. */
const CELL_GAP = 0.9;

type Extent = { left: number; right: number };

/** The part of a page that a table takes up. */
export type Block = {
  page: number;
  lines: Line[];
  top: number;
  bottom: number;
  across: Rule[];
  down: Rule[];
};

/** A table, which may run over several pages. The cuts are the places where one column ends and the next begins. */
export type FoundTable = { blocks: Block[]; cuts: number[] };

/** Whether a text is an amount, a share or a plain number. */
export const isFigure = (text: string): boolean =>
  /\d/.test(text) &&
  /^[-+(]?\s*(?:₹|Rs\.?|INR|USD|EUR|GBP|\$|€|£)?\s*[-+]?[\d.,' ]+\s*[-)%]?\s*(?:cr|dr)?\.?$/i.test(
    text.trim(),
  );

/** Whether a drawn line stands between two places at some height. */
const isDivided = (
  down: readonly Rule[],
  from: number,
  to: number,
  { baseline, size }: Pick<Line, "baseline" | "size">,
): boolean =>
  down.some(
    (rule) =>
      rule.at > from - 1.5 &&
      rule.at < to + 1.5 &&
      rule.from < baseline - size * 0.3 &&
      rule.to > baseline - size * 0.3,
  );

/** Marks pieces whose edge lines up with that of many others. Columns can stand close together, but words of running text never line up. */
const markAligned = (lines: readonly Line[]): Line[] => {
  const [starts, ends] = [new Map<number, number>(), new Map<number, number>()];
  /** Counts how often an edge occurs, give or take a point. */
  const count = (edges: Map<number, number>, at: number) =>
    [-1, 0, 1].reduce(
      (sum, step) => sum + (edges.get(Math.round(at) + step) ?? 0),
      0,
    );
  for (const { pieces } of lines)
    for (const { left, right } of pieces) {
      starts.set(Math.round(left), (starts.get(Math.round(left)) ?? 0) + 1);
      ends.set(Math.round(right), (ends.get(Math.round(right)) ?? 0) + 1);
    }
  const enough = Math.max(4, lines.length * 0.15);
  return lines.map((line) => ({
    ...line,
    pieces: line.pieces.map((piece, index) => {
      const before = line.pieces[index - 1];
      const aligned =
        before &&
        // "Cr" and "Dr" belong to the amount in front of them.
        !/^[cd]r\.?$/i.test(piece.text) &&
        // Letters of a typewriter font stand in columns everywhere.
        !piece.mono &&
        gapBetween(before, piece) > piece.size * 0.2 &&
        (count(starts, piece.left) >= enough ||
          count(ends, before.right) >= enough);
      return aligned ? { ...piece, aligned } : piece;
    }),
  }));
};

/** Splits a line into cells at wide gaps and at drawn lines. */
const cellsOf = (
  line: Line,
  down: readonly Rule[],
  wide = CELL_GAP,
): (Extent & { pieces: Piece[] })[] =>
  // A single space of a typewriter font is as wide as a gap between columns elsewhere.
  splitWide(line, line.pieces[0].mono ? CELL_GAP : wide)
    .flatMap((group) => {
      const parts: Piece[][] = [[group[0]]];
      group.slice(1).forEach((piece, index) => {
        const last = group[index];
        const [a, b] = last.left < piece.left ? [last, piece] : [piece, last];
        if (piece.aligned || isDivided(down, a.right, b.left, line))
          parts.push([piece]);
        else parts.at(-1)!.push(piece);
      });
      return parts;
    })
    .map((pieces) => ({
      pieces,
      left: Math.min(...pieces.map(({ left }) => left)),
      right: Math.max(...pieces.map(({ right }) => right)),
    }));

/** Adds cells to the columns they lie under, joining columns that a cell connects. */
const widen = (columns: readonly Extent[], cells: readonly Extent[]) => {
  const sorted = [...columns, ...cells]
    .map(({ left, right }) => ({ left, right }))
    .sort((a, b) => a.left - b.left);
  const result: Extent[] = [];
  for (const extent of sorted) {
    const last = result.at(-1);
    if (last && extent.left < last.right)
      last.right = Math.max(last.right, extent.right);
    else result.push(extent);
  }
  return result;
};

/** Counts the cells that don't fit the columns: those over two of them, and those that share one. */
const countClashes = (
  columns: readonly Extent[],
  cells: readonly Extent[],
): number => {
  const taken = new Set<number>();
  let clashes = 0;
  for (const cell of cells) {
    const hits = columns.flatMap((column, index) => {
      const shared =
        Math.min(cell.right, column.right) - Math.max(cell.left, column.left);
      const least = Math.min(
        cell.right - cell.left,
        column.right - column.left,
      );
      return shared > least * 0.25 ? index : [];
    });
    if (hits.length > 1 || hits.some((hit) => taken.has(hit))) clashes += 1;
    hits.forEach((hit) => taken.add(hit));
  }
  return clashes;
};

/** Whether a line of text stands inside a frame, between drawn lines. */
const isFramed = (down: readonly Rule[], { baseline, size }: Line): boolean =>
  down.some(
    ({ from, to }) =>
      from < baseline - size * 0.3 && to > baseline - size * 0.3,
  );

/** Finds the stretches of lines that are set in columns. */
const findBlocks = (
  lines: readonly Line[],
  down: readonly Rule[],
): Line[][] => {
  const found: Line[][] = [];
  let group: Line[] = [];
  let columns: Extent[] = [];
  let rows = 0;
  let solid = 0;
  /** Ends the current stretch and keeps it when it is large enough to be a table. */
  const close = () => {
    if (rows > 2 || (rows === 2 && columns.length > 2))
      found.push(group.slice(0, solid));
    group = [];
    columns = [];
    rows = 0;
    solid = 0;
  };
  lines.forEach((line, index) => {
    const cells = cellsOf(line, down);
    const last = group.at(-1);
    if (last) {
      const usual = median(
        group.slice(1).map((item, at) => item.baseline - group[at].baseline),
      );
      const step = line.baseline - last.baseline;
      const framed = isFramed(down, line);
      const isFar = step > Math.max(line.size * 3.2, usual * 1.8);
      const clashes = countClashes(columns, cells);
      const isOther =
        cells.length > 1
          ? clashes > (rows < 6 ? 1 : cells.length / 2) ||
            (cells.length > 3 && clashes > 0 && columns.length === 2)
          : clashes > 0 && !isBetweenRows(lines, index, usual);
      if (
        framed !== isFramed(down, last) ||
        (!framed && (isFar || isOther || line.size > last.size * 1.3))
      )
        close();
    }
    if (!group.length && cells.length < 2) return;
    group.push(line);
    if (cells.length > 1) {
      if (!countClashes(columns, cells)) columns = widen(columns, cells);
      rows += 1;
      solid = group.length;
    } else if (
      // The end of a wrapped cell, unless it is a note that starts at the edge.
      solid === group.length - 1 &&
      columns
        .slice(1)
        .some(
          ({ left, right }) => line.left > left - 4 && line.right < right + 4,
        )
    )
      solid = group.length;
  });
  close();
  return found;
};

/** Whether a line that reaches over several columns stands as close to its neighbours as rows do. */
const isBetweenRows = (
  lines: readonly Line[],
  index: number,
  pitch: number,
): boolean => {
  const [before, line, after] = [
    lines[index - 1],
    lines[index],
    lines[index + 1],
  ];
  return (
    Boolean(before && after) &&
    line.baseline - before.baseline <= pitch * 1.15 &&
    after.baseline - line.baseline <= pitch * 1.15
  );
};

/** Gives the places that lie close together only once. */
const distinct = (places: readonly number[], near: number): number[] =>
  [...places]
    .sort((a, b) => a - b)
    .reduce<number[]>((kept, place) => {
      if (!kept.length || place - kept.at(-1)! > near) kept.push(place);
      return kept;
    }, []);

/** Finds places where drawn lines run down along at least half of a table. */
const drawnCuts = (blocks: readonly Block[]): number[] => {
  const height = blocks.reduce((sum, { top, bottom }) => sum + bottom - top, 0);
  const rules = blocks.flatMap(({ down, top, bottom }) =>
    down.map(({ at, from, to }) => ({
      at,
      length: Math.min(to, bottom) - Math.max(from, top),
    })),
  );
  return distinct(
    rules.filter(({ length }) => length > 0).map(({ at }) => at),
    3,
  ).filter(
    (place) =>
      rules
        .filter(({ at, length }) => length > 0 && Math.abs(at - place) <= 3)
        .reduce((sum, { length }) => sum + length, 0) >=
      height * 0.5,
  );
};

/** Finds where the columns of a table meet: at drawn lines, or where hardly any row has text. */
export const findCuts = (blocks: readonly Block[]): number[] => {
  const lines = blocks.flatMap(({ lines: own, down }) =>
    own.map((line) => ({ line, cells: cellsOf(line, down) })),
  );
  const rows = lines.filter(({ cells }) => cells.length > 1);
  const isShort = rows.length < 6;
  const extents = (rows.length ? rows : lines).map(({ line }) =>
    cellsOf(line, [], isShort ? 0.7 : 0.4),
  );
  const all = extents.flat();
  if (!all.length) return [];
  const [left, right] = [
    Math.min(...all.map((cell) => cell.left)),
    Math.max(...all.map((cell) => cell.right)),
  ];
  const drawn = drawnCuts(blocks).filter(
    (at) =>
      all.some((cell) => (cell.left + cell.right) / 2 < at) &&
      all.some((cell) => (cell.left + cell.right) / 2 > at),
  );
  if (drawn.length > 1) return drawn;

  // A title or a long entry may reach over a gap, so a few rows are let through.
  const spared =
    rows.length < 8 ? 0 : Math.max(1, Math.floor(rows.length * 0.04));
  const count = new Uint16Array(Math.ceil((right - left) * 2) + 2);
  for (const cells of extents)
    for (const cell of cells)
      for (
        let at = Math.ceil((cell.left - left) * 2);
        at <= (cell.right - left) * 2;
        at += 1
      )
        count[at] += 1;
  const cuts: number[] = [];
  let start = -1;
  for (let at = 0; at <= count.length; at += 1) {
    if (at < count.length && count[at] <= spared) {
      if (start < 0) start = at;
      continue;
    }
    if (start < 0) continue;
    const gap = { left: left + start / 2, right: left + (at - 1) / 2 };
    start = -1;
    if (gap.right - gap.left < 2) continue;
    // A column with hardly any entries looks like a gap too.
    const lonely = widen(
      [],
      all.filter(
        (cell) => cell.left >= gap.left - 1 && cell.right <= gap.right + 1,
      ),
    );
    const stops = [
      gap.left,
      ...lonely.flatMap((cell) => [cell.left, cell.right]),
      gap.right,
    ];
    for (let index = 0; index < stops.length; index += 2) {
      const middle = (stops[index] + stops[index + 1]) / 2;
      if (
        all.some((cell) => cell.right <= middle + 1) &&
        all.some((cell) => cell.left >= middle - 1)
      )
        cuts.push(middle);
    }
  }
  const [line] = drawn;
  return line === undefined
    ? cuts
    : [...cuts.filter((cut) => Math.abs(cut - line) > 8), line].sort(
        (a, b) => a - b,
      );
};

/** Makes a block out of lines. */
const toBlock = (page: number, text: PageText, lines: Line[]): Block => {
  const top = lines[0].baseline - lines[0].size;
  const bottom = lines.at(-1)!.baseline + lines.at(-1)!.size * 0.4;
  const [left, right] = [
    Math.min(...lines.map((line) => line.left)),
    Math.max(...lines.map((line) => line.right)),
  ];
  return {
    page,
    lines,
    top,
    bottom,
    down: text.down.filter(
      ({ at, from, to }) =>
        at > left - 12 && at < right + 12 && from < bottom && to > top,
    ),
    across: text.across.filter(
      ({ at, from, to }) =>
        at > top - 6 && at < bottom + 6 && from < right && to > left,
    ),
  };
};

/** Puts text into lines, without those that only rule off a table with dashes. */
const readLines = (pieces: readonly Piece[]): Line[] =>
  markAligned(
    makeLines(pieces).filter(({ pieces: own }) =>
      own.some(({ text }) => !/^[-=_*.~]{3,}$/.test(text)),
    ),
  );

/** Finds the tables on a page. */
export const findPageTables = (text: PageText, page: number): Block[] => {
  const pieces = text.layers[0]?.pieces ?? [];
  // Running text in two columns looks like a table with two columns, unless there is a frame.
  const hasFrame = text.down.length > 1 && text.across.length > 2;
  const parts = hasFrame ? [pieces] : readingOrder(pieces);
  return parts
    .flatMap((part) => findBlocks(readLines(part), text.down))
    .map((lines) => toBlock(page, text, lines));
};

/** Takes everything on a page as one table. */
export const wholePage = (text: PageText, page: number): Block[] => {
  const lines = readLines(text.layers[0]?.pieces ?? []);
  return lines.length ? [toBlock(page, text, lines)] : [];
};

/** Whether a block goes on with the columns of a table from the page before. */
const isContinued = (before: Block, next: Block): boolean => {
  if (next.page !== before.page + 1) return false;
  /** Lists the rows of a block as cells. */
  const rowsOf = ({ lines, down }: Block) =>
    lines.map((line) => cellsOf(line, down)).filter(({ length }) => length > 1);
  const [a, b] = [rowsOf(before), rowsOf(next)];
  const columns = a.reduce<Extent[]>(
    (sum, cells) => (countClashes(sum, cells) ? sum : widen(sum, cells)),
    [],
  );
  const others = b.reduce<Extent[]>(
    (sum, cells) => (countClashes(sum, cells) ? sum : widen(sum, cells)),
    [],
  );
  const clashes = b.reduce(
    (sum, cells) => sum + countClashes(columns, cells),
    0,
  );
  return (
    Math.abs(columns.length - others.length) <=
      Math.max(1, columns.length * 0.25) && clashes <= b.flat().length * 0.1
  );
};

/** Joins blocks that are one table over several pages. */
export const joinBlocks = (pages: readonly Block[][]): FoundTable[] => {
  const tables: Block[][] = [];
  let open: Block[] | undefined;
  for (const blocks of pages) {
    blocks.forEach((block, index) => {
      if (index === 0 && open && isContinued(open.at(-1)!, block))
        open.push(block);
      else {
        open = [block];
        tables.push(open);
      }
    });
    if (!blocks.length) open = undefined;
  }
  return tables.map((blocks) => ({ blocks, cuts: findCuts(blocks) }));
};

/** Finds the column that holds a place. */
const columnAt = (cuts: readonly number[], at: number): number => {
  const index = cuts.findIndex((cut) => at < cut);
  return index < 0 ? cuts.length : index;
};

/** Sorts the text of a line into columns. Pieces that reach over a cut are split at the nearest word. */
const sortIntoColumns = (line: Line, cuts: readonly number[]): Piece[][] => {
  const columns: Piece[][] = Array.from({ length: cuts.length + 1 }, () => []);
  const isTitle = line.pieces.length === 1;
  for (const piece of line.pieces) {
    const { left, right, size } = piece;
    const edge = Math.min(size * 0.5, (right - left) * 0.2);
    const [from, to] = [
      columnAt(cuts, left + edge),
      columnAt(cuts, right - edge),
    ];
    if (from === to || isTitle)
      columns[isTitle ? from : columnAt(cuts, (left + right) / 2)].push(piece);
    else
      for (const word of splitPiece(piece, /\S+/g))
        columns[columnAt(cuts, (word.left + word.right) / 2)].push(word);
  }
  return columns;
};

type Row = { cells: string[]; line: Line; filled: number };

/** Adds the text of a wrapped line to the row it belongs to. */
const addTo = (
  row: string[],
  cells: readonly string[],
  isAbove: boolean,
  glue: string,
) =>
  cells.forEach((cell, index) => {
    if (cell)
      row[index] = (isAbove ? [cell, row[index]] : [row[index], cell])
        .filter(Boolean)
        .join(glue);
  });

/** Joins lines into rows. A line with few cells is taken for the end, or the start, of the entry beside it. */
const joinWrapped = (rows: readonly Row[], glue: string): string[][] => {
  const usual = median(
    rows.map(({ filled }) => filled).filter((filled) => filled > 1),
  );
  const keyed = rows.filter(({ filled }) => filled >= usual);
  const hasKey =
    keyed.filter(({ cells }) => cells[0]).length >= keyed.length * 0.8;
  /** Whether a line is the second line of a header, such as "Date" below "Value". */
  const isHeaderEnd = ({ cells }: Row, index: number) =>
    hasKey &&
    index > 0 &&
    !cells[0] &&
    cells.every(
      (cell, column) =>
        !cell ||
        (!isFigure(cell) &&
          rows[index - 1].cells[column] &&
          !isFigure(rows[index - 1].cells[column])),
    );
  const isMain = rows.map(
    (row, index) =>
      row.filled >= Math.max(2, Math.ceil(usual * 0.6)) &&
      !isHeaderEnd(row, index),
  );
  const mains = rows.flatMap((_, index) => (isMain[index] ? index : []));
  if (!mains.length) return rows.map(({ cells }) => cells);
  const pitch = median(
    mains
      .slice(1)
      .flatMap((at, index) =>
        at - mains[index] === 1
          ? rows[at].line.baseline - rows[at - 1].line.baseline
          : [],
      ),
  );
  const result = rows.map(({ cells }) => [...cells]);
  const isGone = new Set<number>();
  /** Gives the distance between two lines. */
  const step = (index: number) =>
    rows[index].line.baseline - rows[index - 1].line.baseline;
  /** Whether a line can be a part of the row with a given number. The nearer lines of that row have been read already. */
  const fits = (index: number, main: number) => {
    const { cells, line } = rows[index];
    const target = rows[main];
    const near = index > main ? step(index) : step(index + 1);
    return cells.every((cell, column) => {
      if (!cell) return true;
      const other = result[main][column];
      if (isFigure(cell) && isFigure(target.cells[column])) return false;
      // Text in the first column is a row of its own, unless its lines stand closer than rows do.
      if (column === 0) return pitch > 0 && near < pitch * 0.85 && other !== "";
      // Beside an empty cell only the lines of centred text fit, which stand half a line off.
      return other !== "" || near < line.size;
    });
  };
  /** Joins the lines between two rows, given as numbers of their own. */
  const settle = (
    from: number,
    to: number,
    before?: number,
    after?: number,
  ) => {
    // The widest step shows where the text of one row ends and that of the next begins.
    let split = to;
    if (after !== undefined) {
      const steps = Array.from({ length: to - from + 1 }, (_, index) => ({
        at: from + index,
        step: from + index > 0 ? step(from + index) : Infinity,
      }));
      const [widest, narrowest] = [
        Math.max(...steps.map((item) => item.step)),
        Math.min(...steps.map((item) => item.step)),
      ];
      if (widest > narrowest * 1.2)
        split = steps.find((item) => item.step === widest)!.at;
    }
    /** Adds a line to a row, if it stands near enough and fits in. */
    const add = (index: number, main: number | undefined, near: number) => {
      if (
        main === undefined ||
        near > rows[index].line.size * 2.2 ||
        !fits(index, main)
      )
        return;
      isGone.add(index);
      addTo(result[main], rows[index].cells, index < main, glue);
    };
    for (let index = from; index < split; index += 1)
      add(index, before, index > 0 ? step(index) : 0);
    // From the bottom up, so that the text reads from the top down.
    for (let index = to - 1; index >= split; index -= 1)
      add(index, after, step(index + 1));
  };
  settle(0, mains[0], undefined, mains[0]);
  mains.forEach((main, index) =>
    settle(main + 1, mains[index + 1] ?? rows.length, main, mains[index + 1]),
  );
  return result.filter((_, index) => !isGone.has(index));
};

export type ReadTableOptions = {
  /** Joins the lines of a long entry into one row. */
  wrap?: boolean;
  /** What stands between lines that were joined. */
  glue?: string;
};

/** Reads the rows of one block. */
const readBlock = (
  { lines, across }: Block,
  cuts: readonly number[],
  { wrap = true, glue = " " }: ReadTableOptions,
): string[][] => {
  const rows = lines.map((line): Row => {
    const cells = sortIntoColumns(line, cuts).map((pieces) =>
      joinPieces(pieces).trim(),
    );
    return { cells, line, filled: cells.filter(Boolean).length };
  });
  if (!wrap) return rows.map(({ cells }) => cells);
  const width =
    Math.max(...lines.map(({ right }) => right)) -
    Math.min(...lines.map(({ left }) => left));
  const borders = distinct(
    across
      .filter(({ from, to }) => to - from >= width * 0.5)
      .map(({ at }) => at),
    3,
  );
  const bands = new Map<number, Row[]>();
  for (const row of rows) {
    const middle = row.line.baseline - row.line.size * 0.3;
    const band = borders.filter((border) => border < middle).length;
    bands.set(band, [...(bands.get(band) ?? []), row]);
  }
  const full = Math.max(2, Math.ceil((cuts.length + 1) * 0.6));
  return [...bands.values()].flatMap((band) => {
    const isOneRow =
      bands.size > 2 && band.filter(({ filled }) => filled >= full).length < 2;
    if (!isOneRow) return joinWrapped(band, glue);
    const cells = Array<string>(cuts.length + 1).fill("");
    band.forEach((row) => addTo(cells, row.cells, false, glue));
    return [cells];
  });
};

/** Makes texts comparable that differ only in spaces or capitals. */
const flat = (row: readonly string[]): string =>
  row.join("|").toLowerCase().replace(/\s+/g, "");

/** Reads a table as rows of text. A header that is printed again on every page is kept once. */
export const readTable = (
  { blocks }: Pick<FoundTable, "blocks">,
  cuts: readonly number[],
  options: ReadTableOptions = {},
): string[][] => {
  const parts = blocks.map((block) =>
    readBlock(block, cuts, options).filter((row) => row.some(Boolean)),
  );
  const [first = []] = parts;
  return parts.flatMap((rows, index) => {
    if (index === 0) return rows;
    let same = 0;
    while (
      same < Math.min(4, rows.length, first.length) &&
      flat(rows[same]) === flat(first[same])
    )
      same += 1;
    return rows.slice(same);
  });
};

/** Moves, adds or removes a cut, keeping them in order and a little apart. */
export const placeCut = (
  cuts: readonly number[],
  index: number,
  at: number,
  width: number,
): number[] => {
  const [low, high] = [
    (cuts[index - 1] ?? 0) + 3,
    (cuts[index + 1] ?? width) - 3,
  ];
  return cuts.with(index, Math.min(Math.max(at, low), high));
};

/** Adds a cut in the middle of the widest column, or at a wanted place. */
export const addCut = (
  cuts: readonly number[],
  left: number,
  right: number,
  at?: number,
): number[] => {
  const stops = [left, ...cuts, right];
  const widest = stops
    .slice(1)
    .map((stop, index) => ({
      middle: (stop + stops[index]) / 2,
      width: stop - stops[index],
    }))
    .sort((a, b) => b.width - a.width)[0].middle;
  return [...cuts, at ?? widest].sort((a, b) => a - b);
};
