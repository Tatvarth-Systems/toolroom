/** A stretch of text as it lies on a page, in points from the upper left corner. */
export type Piece = {
  text: string;
  left: number;
  right: number;
  /** The line the letters stand on. */
  baseline: number;
  size: number;
  /** Whether a space follows it. */
  space?: boolean;
  bold?: boolean;
  italic?: boolean;
  mono?: boolean;
  serif?: boolean;
  rtl?: boolean;
  /** Name of the font as the file gives it. */
  font?: string;
  /** Address that a click on it opens. */
  link?: string;
  /** Stands exactly above or below others, as the entries of a column do. */
  aligned?: boolean;
  /** Where each letter starts and the last one ends, as shares of the width. Only known when asked for. */
  stops?: readonly number[];
};

/** A drawn line: `at` is its place across its own direction, and it runs from `from` to `to`. */
export type Rule = { at: number; from: number; to: number };

/** The place that a picture takes up. */
export type Area = { left: number; right: number; top: number; bottom: number };

/** The text of a page that runs in one direction. */
export type TextLayer = {
  /** How far the text is turned against the page as shown, in degrees. */
  angle: number;
  pieces: Piece[];
};

/** Everything that is known about the text of one page. */
export type PageText = {
  width: number;
  height: number;
  /** Layers by the amount of text, the main one first. */
  layers: TextLayer[];
  /** Lines that go across and down, as in the frame of a table. */
  across: Rule[];
  down: Rule[];
  /** Places of pictures. Only known when asked for. */
  pictures?: Area[];
};

/** Pieces that stand on one line, from left to right, or the other way in Arabic and Hebrew. */
export type Line = {
  pieces: Piece[];
  left: number;
  right: number;
  baseline: number;
  size: number;
};

/** Gives the middle value. */
export const median = (values: readonly number[]): number =>
  [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;

/** Guesses how wide a letter is compared with others, since a PDF only gives the width of the whole piece. */
const weigh = (letter: string): number =>
  /[\s.,;:'|!iljIft()[\]-]/.test(letter)
    ? 0.55
    : /[mwMW@%—]/.test(letter)
      ? 1.5
      : /[A-Z]/.test(letter)
        ? 1.2
        : 1;

/** Works out where each letter of a text starts, as shares of its whole width. */
export const placeLetters = (
  text: string,
  widths: ReadonlyMap<string, number> | undefined,
  whole: number,
): number[] => {
  const usual = 500;
  const letters = Array.from(text, (letter) => ({
    letter,
    width:
      widths?.get(letter) ?? (letter === " " ? 250 : weigh(letter) * usual),
  }));
  const sum = letters.reduce((total, { width }) => total + width, 0);
  const spaces = letters.filter(({ letter }) => letter === " ").length;
  // What is left over or missing belongs to the spaces, which is how lines are made equally long.
  const extra = spaces ? (whole - sum) / spaces : 0;
  // Spaces can't take up everything when letters were moved apart or closer together.
  const share = extra > -200 && extra < 2000 ? extra : 0;
  const total = sum + share * spaces || 1;
  const stops = [0];
  let at = 0;
  for (const { letter, width } of letters) {
    at += width + (letter === " " ? share : 0);
    for (let unit = 0; unit < letter.length; unit += 1) stops.push(at / total);
  }
  return stops;
};

/** Cuts a stretch out of a piece and works out where it lies. */
export const slicePiece = (piece: Piece, from: number, to: number): Piece => {
  const { stops } = piece;
  if (stops) {
    const width = piece.right - piece.left;
    const [start, end] = [stops[from], stops[to]];
    return {
      ...piece,
      text: piece.text.slice(from, to),
      left: piece.left + start * width,
      right: piece.left + end * width,
      space: to < piece.text.length || piece.space,
      stops: stops
        .slice(from, to + 1)
        .map((stop) => (stop - start) / (end - start || 1)),
    };
  }
  const letters = Array.from(piece.text);
  const weights = letters.map((letter) => (piece.mono ? 1 : weigh(letter)));
  let [before, inside, all, at] = [0, 0, 0, 0];
  letters.forEach((letter, index) => {
    if (at < from) before += weights[index];
    else if (at < to) inside += weights[index];
    all += weights[index];
    at += letter.length;
  });
  const unit = (piece.right - piece.left) / (all || 1);
  const start = piece.rtl
    ? piece.right - (before + inside) * unit
    : piece.left + before * unit;
  return {
    ...piece,
    text: piece.text.slice(from, to),
    left: start,
    right: start + inside * unit,
    space: to < piece.text.length || piece.space,
  };
};

/** Splits a piece wherever the expression doesn't match, as with words or runs of spaces. */
export const splitPiece = (piece: Piece, parts: RegExp): Piece[] => {
  const found = [...piece.text.matchAll(parts)];
  return found.length === 1 && found[0][0] === piece.text
    ? [piece]
    : found.map(({ 0: text, index }) =>
        slicePiece(piece, index, index + text.length),
      );
};

/** Takes spaces off the ends and splits at wide gaps, which some programs write as a row of spaces. */
export const tidyPieces = (pieces: readonly Piece[]): Piece[] =>
  pieces.flatMap((piece) => splitPiece(piece, /\S+(?: \S+)*/g));

/** Whether two pieces are the same text printed twice to look bold. */
const isEcho = (a: Piece, b: Piece): boolean =>
  a.text === b.text &&
  Math.abs(a.left - b.left) < a.size * 0.2 &&
  Math.abs(a.baseline - b.baseline) < a.size * 0.2;

/** Size of raised and lowered letters against their line, at most. Browsers print them with 0.83. */
export const RAISED = 0.85;

/** Whether a piece stands on a line, or is a raised or lowered letter beside it. */
const isOnLine = (
  line: { baseline: number; size: number },
  piece: { baseline: number; size: number },
): boolean => {
  const [small, large] = line.size < piece.size ? [line, piece] : [piece, line];
  const offset = small.baseline - large.baseline;
  return (
    Math.abs(offset) <= small.size * 0.3 ||
    (small.size <= large.size * RAISED &&
      offset > -large.size * 0.6 &&
      offset < large.size * 0.3)
  );
};

/** Puts pieces that stand on the same line together, from top to bottom. Raised and lowered letters stay with their line. */
export const makeLines = (pieces: readonly Piece[]): Line[] => {
  const lines: Line[] = [];
  for (const piece of [...pieces].sort((a, b) => a.baseline - b.baseline)) {
    const line = lines.slice(-4).findLast((other) => isOnLine(other, piece));
    if (!line) {
      const { left, right, baseline, size } = piece;
      lines.push({ pieces: [piece], left, right, baseline, size });
      continue;
    }
    if (line.pieces.some((other) => isEcho(other, piece))) continue;
    line.pieces.push(piece);
    line.left = Math.min(line.left, piece.left);
    line.right = Math.max(line.right, piece.right);
    if (piece.size > line.size) {
      line.size = piece.size;
      line.baseline = piece.baseline;
    }
  }
  for (const line of lines) {
    const backwards = line.pieces.reduce(
      (sum, { rtl, text }) => sum + (rtl ? text.length : -text.length),
      0,
    );
    line.pieces.sort((a, b) =>
      backwards > 0 ? b.right - a.right : a.left - b.left,
    );
  }
  return lines.sort((a, b) => a.baseline - b.baseline);
};

/** Gives the empty space between two neighbours on a line. */
export const gapBetween = (a: Piece, b: Piece): number =>
  Math.max(b.left - a.right, a.left - b.right);

/** Whether two neighbours on a line are separate words. */
export const isApart = (a: Piece, b: Piece): boolean =>
  Boolean(a.space) || gapBetween(a, b) > Math.min(a.size, b.size) * 0.15;

/** Gap, in letter sizes, above which neighbours on a line belong to different columns. */
export const WIDE = 1.6;

/** Splits a line where there are wide gaps, as between the columns of a table. */
export const splitWide = ({ pieces }: Line, wide = WIDE): Piece[][] => {
  const groups: Piece[][] = [];
  pieces.forEach((piece, index) => {
    const last = pieces[index - 1];
    if (
      last &&
      gapBetween(last, piece) <= Math.max(last.size, piece.size) * wide
    )
      groups.at(-1)!.push(piece);
    else groups.push([piece]);
  });
  return groups;
};

/** Writes pieces of one line as text, with spaces between words. */
export const joinPieces = (pieces: readonly Piece[]): string =>
  pieces
    .map((piece, index) => {
      const next = pieces[index + 1];
      return next && isApart(piece, next) && !/\s$/.test(piece.text)
        ? `${piece.text} `
        : piece.text;
    })
    .join("");

/** Fewest lines, and letters in a usual line, that make a column of running text rather than of a table. */
const COLUMN = { lines: 4, letters: 20 };

/** Whether pieces look like running text: enough lines, and long ones. */
const isRunningText = (pieces: readonly Piece[]): boolean => {
  const lines = makeLines(pieces);
  return (
    lines.length >= COLUMN.lines &&
    median(lines.map((line) => joinPieces(line.pieces).length)) >=
      COLUMN.letters &&
    // A table has several cells in most of its lines.
    lines.filter((line) => splitWide(line).length > 1).length <=
      lines.length * 0.3
  );
};

/** Gives the upper and lower edge of a piece. */
const edges = ({ baseline, size }: Piece) => ({
  top: baseline - size * 0.8,
  bottom: baseline + size * 0.25,
});

/** Finds two columns of running text: what stands above them, left, right and below. */
const findColumns = (pieces: readonly Piece[]): Piece[][] | undefined => {
  const votes = new Map<number, number>();
  for (const line of makeLines(pieces))
    line.pieces.forEach((piece, index) => {
      const next = line.pieces[index + 1];
      if (!next || gapBetween(piece, next) < piece.size * 0.7) return;
      const [a, b] = piece.left < next.left ? [piece, next] : [next, piece];
      const middle = Math.round((a.right + b.left) / 2 / 4) * 4;
      votes.set(middle, (votes.get(middle) ?? 0) + 1);
    });
  const places = [...votes].sort((a, b) => b[1] - a[1]).slice(0, 12);
  let best: { parts: Piece[][]; lines: number } | undefined;
  for (const [x] of places) {
    /** Whether a piece reaches over the gap, as a heading does. */
    const crosses = ({ left, right }: Piece) => left < x - 1 && right > x + 1;
    const walls = pieces
      .filter(crosses)
      .map(edges)
      .sort((a, b) => a.top - b.top);
    let from = -Infinity;
    for (const { top, bottom } of [
      ...walls,
      { top: Infinity, bottom: Infinity },
    ]) {
      if (top > from) {
        const inside = pieces.filter(
          (piece) =>
            !crosses(piece) && piece.baseline > from && piece.baseline < top,
        );
        const left = inside.filter((piece) => piece.right <= x + 1);
        const right = inside.filter((piece) => piece.right > x + 1);
        const lines = Math.min(left.length, right.length);
        if (
          lines >= COLUMN.lines &&
          (!best || lines > best.lines) &&
          isRunningText(left) &&
          // Three columns are found one after the other, so the rest may hold a gap of its own.
          (isRunningText(right) || findColumns(right))
        )
          best = {
            lines,
            parts: [
              pieces.filter(({ baseline }) => baseline <= from),
              left,
              right,
              pieces.filter(({ baseline }) => baseline >= top),
            ],
          };
      }
      from = Math.max(from, bottom);
    }
  }
  return best && best.parts.filter((part) => part.length);
};

/** Splits the text of a page into stretches in the order in which people read them, column by column. */
export const readingOrder = (pieces: readonly Piece[]): Piece[][] => {
  if (!pieces.length) return [];
  const parts = findColumns(pieces);
  if (!parts) return [[...pieces]];
  const backwards = pieces.filter(({ rtl }) => rtl).length > pieces.length / 2;
  const ordered = parts.map(readingOrder);
  // Right-to-left scripts start with the right column.
  const at = parts.findIndex(
    (part, index) =>
      parts[index + 1] &&
      Math.min(...parts[index + 1].map(({ left }) => left)) >
        Math.max(...part.map(({ right }) => right)),
  );
  if (backwards && at >= 0) ordered.splice(at, 2, ordered[at + 1], ordered[at]);
  return ordered.flat();
};
