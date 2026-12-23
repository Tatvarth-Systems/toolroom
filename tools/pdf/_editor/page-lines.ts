import {
  isApart,
  joinPieces,
  makeLines,
  median,
  splitPiece,
  splitWide,
  type PageText,
  type Piece,
} from "../_kit/page-text";
import type { FontName } from "../_marks/fonts";
import { DESCENT, type Box } from "../_marks/marks";

/** A line of text that is on a page already. */
export type PageLine = Box & {
  text: string;
  baseline: number;
  size: number;
  font: FontName;
  bold: boolean;
  italic: boolean;
  /** Where its words start and end, from left to right. */
  words: readonly { from: number; to: number }[];
};

/** Finds where the words of a line start and end. A word can be spread over several pieces. */
const findWords = (parts: readonly Piece[]): PageLine["words"] => {
  const words: { from: number; to: number }[] = [];
  let last: Piece | undefined;
  for (const piece of parts.flatMap((part) => splitPiece(part, /\S+/g))) {
    const word = words.at(-1);
    if (word && last && !isApart(last, piece)) {
      word.from = Math.min(word.from, piece.left);
      word.to = Math.max(word.to, piece.right);
    } else words.push({ from: piece.left, to: piece.right });
    last = piece;
  }
  return words;
};

/** Finds the lines of a page with their places and looks. Turned text is left out. */
export const linesOf = ({ layers }: PageText): PageLine[] => {
  const pieces = layers.find(({ angle }) => angle === 0)?.pieces ?? [];
  return makeLines(pieces)
    .flatMap((line) => splitWide(line))
    .map((parts) => {
      const [first] = parts;
      const size = median(parts.map((part) => part.size));
      const baseline = median(parts.map((part) => part.baseline));
      const left = Math.min(...parts.map((part) => part.left));
      const right = Math.max(...parts.map((part) => part.right));
      return {
        text: joinPieces(parts).trim(),
        x: left,
        y: baseline - size * 0.95,
        width: right - left,
        height: size * (0.95 + DESCENT),
        baseline,
        size,
        font: first.mono ? "mono" : first.serif ? "serif" : "sans",
        bold: Boolean(first.bold),
        italic: Boolean(first.italic),
        words: findWords(parts),
      } as const;
    });
};

/** Whether an area goes through a line: over its middle, or as a flat stroke inside it. */
const isThrough = (area: Box, line: Box): boolean => {
  const middle = line.y + line.height / 2;
  return (
    (middle >= area.y && middle <= area.y + area.height) ||
    (area.y >= line.y && area.y + area.height <= line.y + line.height)
  );
};

/** Fits an area to the whole words it touches. Without any, it stays as drawn. */
export const snapToWords = (
  area: Box,
  lines: readonly PageLine[],
): readonly Box[] => {
  const touched = lines.flatMap((line) => {
    if (!isThrough(area, line)) return [];
    const words = line.words.filter(
      ({ from, to }) => to > area.x && from < area.x + area.width,
    );
    if (!words.length) return [];
    const pad = line.size * 0.1;
    const from = Math.min(...words.map((word) => word.from)) - pad;
    const to = Math.max(...words.map((word) => word.to)) + pad;
    return [{ x: from, y: line.y, width: to - from, height: line.height }];
  });
  return touched.length ? touched : [area];
};

/** Fits an area drawn with a highlighter to the lines it touches. Without any, it stays as drawn. */
export const snapToLines = (
  area: Box,
  lines: readonly PageLine[],
): readonly Box[] => {
  const touched = lines.flatMap((line) => {
    const from = Math.max(area.x, line.x);
    const to = Math.min(area.x + area.width, line.x + line.width);
    return isThrough(area, line) && to - from > 2
      ? [{ x: from - 1, y: line.y, width: to - from + 2, height: line.height }]
      : [];
  });
  return touched.length ? touched : [area];
};
