import type { Size } from "../_kit/paper";
import {
  ASCENT,
  DESCENT,
  LEADING,
  type Look,
  type Mark,
  type Point,
} from "../_marks/marks";
import type { Measure } from "../_marks/measure";

/** What is repeated or shown once: words, or a picture with its shape. */
export type Motif =
  | { kind: "text"; text: string; look: Omit<Look, "size"> }
  | { kind: "picture"; picture: string; ratio: number };

export type Layout = "once" | "tiles";

export type WatermarkSettings = {
  motif: Motif;
  layout: Layout;
  /** Width as a share of the room along its direction, from 0 to 1. */
  share: number;
  /** Degrees by which it rises from left to right. */
  angle: number;
  opacity: number;
  /** Where the middle goes when it is shown once, as shares of the page from the top left. */
  spot: Point;
};

/** Letters look centered when their middle is this far above the line they stand on, as a share of the size. */
const MIDDLE = 0.36;

/** Most repeats on one page, so that tiny marks don't make a file slow. */
const MOST = 300;

/** Finds how long a line in the middle of the page can be at an angle. */
const roomAlong = ({ width, height }: Size, angle: number): number => {
  const radians = (angle * Math.PI) / 180;
  return Math.min(
    width / Math.max(1e-6, Math.abs(Math.cos(radians))),
    height / Math.max(1e-6, Math.abs(Math.sin(radians))),
  );
};

/** Gives the lines of a text without empty ones at the start and end. */
const linesOf = (text: string): string[] =>
  text.replace(/^\s*\n|\s+$/g, "").split(/\r\n?|\n/);

/** Works out the marks for a page of one size. */
export const planWatermark = (
  size: Size,
  { motif, layout, share, angle, opacity, spot }: WatermarkSettings,
  measure: Measure,
): Mark[] => {
  const width = roomAlong(size, angle) * share;
  let height: number;
  let markAt: (point: Point) => Mark;
  if (motif.kind === "picture") {
    height = width * motif.ratio;
    markAt = ([x, y]) => ({
      kind: "picture",
      picture: motif.picture,
      x: x - width / 2,
      y: y - height / 2,
      width,
      height,
      opacity,
      turn: { angle: -angle, x, y },
    });
  } else {
    const lines = linesOf(motif.text);
    const unit = Math.max(
      ...lines.map((line) => measure(line, { ...motif.look, size: 1 })),
    );
    if (!(unit > 0)) return [];
    const letters = Math.min(width / unit, size.height / lines.length);
    height = letters * ((lines.length - 1) * LEADING + ASCENT + DESCENT);
    markAt = ([x, y]) => ({
      kind: "text",
      lines,
      ...motif.look,
      size: letters,
      align: "middle",
      x,
      y: y + letters * (MIDDLE - ((lines.length - 1) * LEADING) / 2),
      opacity,
      turn: { angle: -angle, x, y },
    });
  }
  const middle: Point = [size.width / 2, size.height / 2];
  if (layout === "once")
    return [markAt([spot[0] * size.width, spot[1] * size.height])];

  const reach = Math.hypot(size.width, size.height) / 2;
  let [across, down] = [width * 1.35, height + Math.max(height, width * 0.35)];
  const crowd = (size.width * size.height) / (across * down) / MOST;
  if (crowd > 1) [across, down] = [across * crowd, down];
  const radians = (-angle * Math.PI) / 180;
  const [cos, sin] = [Math.cos(radians), Math.sin(radians)];
  const half = Math.hypot(width, height) / 2;
  const marks: Mark[] = [];
  const [rows, columns] = [
    Math.ceil((reach + half) / down),
    Math.ceil((reach + half) / across) + 1,
  ];
  for (let row = -rows; row <= rows; row += 1)
    for (let column = -columns; column <= columns; column += 1) {
      // Every second row is moved by half a step, like bricks.
      const x = (column + (row % 2 ? 0.5 : 0)) * across;
      const y = row * down;
      const point: Point = [
        middle[0] + x * cos - y * sin,
        middle[1] + x * sin + y * cos,
      ];
      const isSeen =
        point[0] > -half &&
        point[1] > -half &&
        point[0] < size.width + half &&
        point[1] < size.height + half;
      if (isSeen) marks.push(markAt(point));
    }
  return marks;
};

/** Gives the marks for each page. Pages of the same size share one list, which is then stored only once. */
export const planPages = (
  sizes: readonly Size[],
  pages: readonly number[],
  settings: WatermarkSettings,
  measure: Measure,
): Map<number, Mark[]> => {
  const made = new Map<string, Mark[]>();
  return new Map(
    pages.map((page) => {
      const size = sizes[page];
      const key = `${size.width.toFixed(2)} ${size.height.toFixed(2)}`;
      const marks = made.get(key) ?? planWatermark(size, settings, measure);
      made.set(key, marks);
      return [page, marks];
    }),
  );
};
