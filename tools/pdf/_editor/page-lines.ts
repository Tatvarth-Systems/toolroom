import {
  joinPieces,
  makeLines,
  median,
  splitWide,
  type PageText,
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
      } as const;
    });
};

/** Fits an area drawn with a highlighter to the lines it touches. Without any, it stays as drawn. */
export const snapToLines = (
  area: Box,
  lines: readonly PageLine[],
): readonly Box[] => {
  const touched = lines.flatMap((line) => {
    const middle = line.y + line.height / 2;
    const from = Math.max(area.x, line.x);
    const to = Math.min(area.x + area.width, line.x + line.width);
    // A flat stroke through a line counts as well as a box around it.
    const isTouched =
      (middle >= area.y && middle <= area.y + area.height) ||
      (area.y >= line.y && area.y + area.height <= line.y + line.height);
    return isTouched && to - from > 2
      ? [{ x: from - 1, y: line.y, width: to - from + 2, height: line.height }]
      : [];
  });
  return touched.length ? touched : [area];
};
