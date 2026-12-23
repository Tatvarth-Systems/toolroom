import type { FontName } from "./fonts";

/** A point on the page as people see it, in points from the top left corner. */
export type Point = readonly [number, number];

export type Box = { x: number; y: number; width: number; height: number };

/** A turn clockwise in degrees around a point. */
export type Turn = { angle: number; x: number; y: number };

/** How text looks. The color is six-digit HEX. */
export type Look = {
  font: FontName;
  bold?: boolean;
  italic?: boolean;
  size: number;
  color: string;
};

export type Align = "start" | "middle" | "end";

type Shared = { opacity?: number; turn?: Turn };

/** Lines of text. The place is where the first line stands, at its start, middle or end. */
export type TextMark = Shared &
  Look & {
    kind: "text";
    lines: readonly string[];
    x: number;
    y: number;
    align?: Align;
    /** An area painted over first, to cover what the text replaces. */
    cover?: Box & { color: string };
  };

/** A picture, named as in the list that goes with the marks. */
export type PictureMark = Shared & Box & { kind: "picture"; picture: string };

/** A rectangle or an oval with an edge, a filling or both. */
export type ShapeMark = Shared &
  Box & {
    kind: "shape";
    shape: "box" | "oval";
    stroke?: string;
    thickness: number;
    fill?: string;
    /** Lets what is below show through, like a highlighter. */
    marker?: boolean;
  };

/** A straight line, with a head at its end if it is an arrow. */
export type LineMark = Shared & {
  kind: "line";
  from: Point;
  to: Point;
  arrow?: boolean;
  stroke: string;
  thickness: number;
};

/** Strokes of a pen. Their points are shares of the box, so the drawing can be moved and resized. */
export type InkMark = Shared &
  Box & {
    kind: "ink";
    strokes: readonly (readonly Point[])[];
    stroke: string;
    thickness: number;
  };

/** Something that is put on a page. */
export type Mark = TextMark | PictureMark | ShapeMark | LineMark | InkMark;

/** Pictures by name. */
export type MarkPictures = Readonly<
  Record<string, { type: "png" | "jpeg"; bytes: Uint8Array<ArrayBuffer> }>
>;

/** Distance between two lines of text, as a multiple of the letter size. */
export const LEADING = 1.2;

/** Share of the letter size that is above and below the line on which text stands. */
export const ASCENT = 0.92;
export const DESCENT = 0.24;

/** A stretch of a curve: two points that pull on it and the one where it ends. */
export type Bend = readonly [Point, Point, Point];

/** Lays a smooth curve through the points of a stroke. */
export const smooth = (
  points: readonly Point[],
): { start: Point; bends: Bend[] } => {
  const bends = points.slice(1).map((end, index): Bend => {
    const start = points[index];
    const before = points[index - 1] ?? start;
    const after = points[index + 2] ?? end;
    return [
      [
        start[0] + (end[0] - before[0]) / 6,
        start[1] + (end[1] - before[1]) / 6,
      ],
      [end[0] - (after[0] - start[0]) / 6, end[1] - (after[1] - start[1]) / 6],
      end,
    ];
  });
  return { start: points[0], bends };
};

/** Gives the strokes of a drawing in points of the page. A single dot becomes a very short line, so that it is seen. */
export const placeStrokes = ({
  strokes,
  x,
  y,
  width,
  height,
}: InkMark): Point[][] =>
  strokes
    .filter((stroke) => stroke.length)
    .map((stroke) => {
      const placed = stroke.map(([across, down]): Point => [
        x + across * width,
        y + down * height,
      ]);
      return placed.length > 1
        ? placed
        : [placed[0], [placed[0][0] + 0.01, placed[0][1]]];
    });

/** Works out an arrow: where its line ends and the corners of its head. */
export const arrowOf = ({
  from,
  to,
  thickness,
}: LineMark): { end: Point; head: readonly Point[] } => {
  const [across, down] = [to[0] - from[0], to[1] - from[1]];
  const length = Math.hypot(across, down) || 1;
  const [ux, uy] = [across / length, down / length];
  const size = Math.min(length, 5 + thickness * 3);
  const [x, y] = [to[0] - ux * size, to[1] - uy * size];
  const half = size * 0.45;
  return {
    // The line stops inside the head, or its blunt end would stick out at the tip.
    end: [to[0] - ux * size * 0.8, to[1] - uy * size * 0.8],
    head: [to, [x - uy * half, y + ux * half], [x + uy * half, y - ux * half]],
  };
};

/** Turns strokes drawn in any units into an ink mark whose box fits them closely. */
export const inkFrom = (
  strokes: readonly (readonly Point[])[],
  look: Pick<InkMark, "stroke" | "thickness">,
): InkMark => {
  const all = strokes.flat();
  const [xs, ys] = [all.map(([x]) => x), all.map(([, y]) => y)];
  const [x, y] = [
    xs.reduce((a, b) => Math.min(a, b), Infinity),
    ys.reduce((a, b) => Math.min(a, b), Infinity),
  ];
  // A straight stroke has no width or height of its own.
  const width = Math.max(1, xs.reduce((a, b) => Math.max(a, b), -Infinity) - x);
  const height = Math.max(
    1,
    ys.reduce((a, b) => Math.max(a, b), -Infinity) - y,
  );
  return {
    kind: "ink",
    x,
    y,
    width,
    height,
    ...look,
    strokes: strokes.map((stroke) =>
      stroke.map(([px, py]): Point => [(px - x) / width, (py - y) / height]),
    ),
  };
};
