import {
  gapBetween,
  isApart,
  makeLines,
  readingOrder,
  splitPiece,
  type Line,
  type PageText,
  type Piece,
} from "../_kit/page-text";
import type { Box } from "../_marks/marks";

/** A word with its places on a page. One that is broken at the end of a line has two. */
export type Word = { text: string; page: number; boxes: Box[] };

/** Stands where a word was broken at the end of a line, and shows as nothing. */
export const BREAK = "\u00ad";

/** A line that holds only a page number, such as "7", "- 7 -" or "Page 7 of 12". */
const PAGE_NUMBER =
  /^[-–—\s]*(?:page|p\.|seite|pág\.?)?\s*\d{1,4}(?:\s*(?:\/|of|von|de)\s*\d{1,4})?[-–—\s]*$/i;

/** Finds the area of a word on the page as people see it. */
const areaOf = ({ left, right, baseline, size }: Piece, angle: number): Box => {
  const radians = (angle * Math.PI) / 180;
  const [cos, sin] = [Math.cos(radians), Math.sin(radians)];
  const corners = [left - size * 0.08, right + size * 0.08].flatMap((x) =>
    [baseline - size * 0.9, baseline + size * 0.25].map((y) => [
      x * cos - y * sin,
      x * sin + y * cos,
    ]),
  );
  const [xs, ys] = [0, 1].map((axis) => corners.map((point) => point[axis]));
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
};

/** Joins the pieces of a line into words. */
const wordsOf = ({ pieces }: Line): Piece[] => {
  const words: Piece[] = [];
  let last: Piece | undefined;
  for (const piece of pieces.flatMap((part) => splitPiece(part, /\S+/g))) {
    const word = words.at(-1);
    if (
      word &&
      last &&
      !isApart(last, piece) &&
      gapBetween(last, piece) > -piece.size
    )
      words[words.length - 1] = {
        ...word,
        text: word.text + piece.text,
        left: Math.min(word.left, piece.left),
        right: Math.max(word.right, piece.right),
        size: Math.max(word.size, piece.size),
        stops: undefined,
      };
    else words.push(piece);
    last = piece;
  }
  return words;
};

/** Reads the words of a page in the order in which people read them. */
export const readWords = (
  { layers }: PageText,
  page: number,
  dropPageNumbers: boolean,
): Word[] => {
  const words: Word[] = [];
  for (const { angle, pieces } of layers)
    for (const part of readingOrder(pieces)) {
      const lines = makeLines(part).map(wordsOf);
      lines.forEach((line, index) => {
        const isEdge = index < 2 || index >= lines.length - 2;
        const text = line.map((word) => word.text).join(" ");
        if (dropPageNumbers && isEdge && PAGE_NUMBER.test(text)) return;
        line.forEach((piece, place) => {
          const last = words.at(-1);
          const box = areaOf(piece, angle);
          const isRest =
            place === 0 &&
            last?.page === page &&
            /\p{L}[-\u00ad\u2010]$/u.test(last.text) &&
            /^\p{Ll}/u.test(piece.text);
          if (!last || !isRest) {
            words.push({ text: piece.text, page, boxes: [box] });
            return;
          }
          last.text = `${last.text.slice(0, -1)}${BREAK}${piece.text}`;
          last.boxes.push(box);
        });
      });
    }
  return words;
};

/** Writes words as text. */
export const joinWords = (words: readonly Word[]): string =>
  words.map(({ text }) => text.replaceAll(BREAK, "")).join(" ");

/** Joins the areas of words that follow each other on a line. */
export const joinBoxes = (words: readonly Word[]): Box[] => {
  const joined: Box[] = [];
  for (const box of words.flatMap(({ boxes }) => boxes)) {
    const last = joined.at(-1);
    const isNext =
      last &&
      Math.abs(last.y - box.y) < box.height * 0.4 &&
      box.x >= last.x &&
      box.x - (last.x + last.width) < box.height;
    if (!isNext) {
      joined.push({ ...box });
      continue;
    }
    const bottom = Math.max(last.y + last.height, box.y + box.height);
    last.width = Math.max(last.width, box.x + box.width - last.x);
    last.y = Math.min(last.y, box.y);
    last.height = bottom - last.y;
  }
  return joined;
};
