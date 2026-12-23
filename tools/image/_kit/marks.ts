import type { FontName } from "@/tools/pdf/_marks/fonts";

import type { Rect, Size } from "./size-plan";

export type Point = { x: number; y: number };

type Base = { id: number; color: string };

/** Text around its middle. */
export type TextMark = Base &
  Point & {
    kind: "text";
    text: string;
    /** What was typed, when lines were broken by the program. */
    raw?: string;
    /** Height of the bar above the picture that belongs to this text, in percent of the picture's width. */
    bar?: number;
    /** Height of the letters. */
    size: number;
    font: FontName;
    bold: boolean;
    align: "left" | "center" | "right";
    /** What is behind the letters to keep them readable. */
    ground: "none" | "edge" | "shadow" | "plate";
    /** Color of the edge or plate. */
    groundColor: string;
    /** Degrees, clockwise when positive. */
    angle: number;
  };
export type LineMark = Base & {
  kind: "arrow" | "line";
  from: Point;
  to: Point;
  thick: number;
};
export type AreaMark = Base &
  Rect & {
    kind: "box" | "oval" | "highlight" | "cover" | "pixels";
    thick: number;
  };
/** A circle with a number, which follows from the order of the steps. */
export type StepMark = Base & Point & { kind: "step"; size: number };
export type PenMark = Base & {
  kind: "pen";
  points: readonly Point[];
  thick: number;
};

/** Something put on a picture, measured in its pixels. */
export type Mark = TextMark | LineMark | AreaMark | StepMark | PenMark;
export type MarkKind = Mark["kind"];

/** A length that looks alike on small and large pictures. */
export const unitOf = ({ width, height }: Size): number =>
  Math.max(1, Math.min(width, height) / 100);

/** Tells whether a mark covers an area. */
export const isArea = (mark: Mark): mark is AreaMark =>
  mark.kind === "box" ||
  mark.kind === "oval" ||
  mark.kind === "highlight" ||
  mark.kind === "cover" ||
  mark.kind === "pixels";

/** Tells whether a mark goes from one point to another. */
export const isLine = (mark: Mark): mark is LineMark =>
  mark.kind === "arrow" || mark.kind === "line";

/** Gives the number shown in each step. */
export const stepNumbers = (
  marks: readonly Mark[],
): ReadonlyMap<number, number> =>
  new Map(
    marks
      .filter(({ kind }) => kind === "step")
      .map(({ id }, index) => [id, index + 1]),
  );

/** Finds the smallest area around some points. */
const around = (points: readonly Point[], room: number): Rect => {
  const [xs, ys] = [points.map(({ x }) => x), points.map(({ y }) => y)];
  const [left, top] = [
    xs.reduce((a, b) => Math.min(a, b)),
    ys.reduce((a, b) => Math.min(a, b)),
  ];
  return {
    x: left - room,
    y: top - room,
    width: xs.reduce((a, b) => Math.max(a, b)) - left + 2 * room,
    height: ys.reduce((a, b) => Math.max(a, b)) - top + 2 * room,
  };
};

/** Finds the area a mark takes up before it is turned. Text needs its measured size. */
export const boundsOf = (
  mark: Mark,
  measure: (mark: TextMark) => Size,
): Rect => {
  if (isArea(mark))
    return { x: mark.x, y: mark.y, width: mark.width, height: mark.height };
  if (mark.kind === "text") {
    const { width, height } = measure(mark);
    return { x: mark.x - width / 2, y: mark.y - height / 2, width, height };
  }
  if (mark.kind === "step")
    return {
      x: mark.x - mark.size / 2,
      y: mark.y - mark.size / 2,
      width: mark.size,
      height: mark.size,
    };
  return mark.kind === "pen"
    ? around(mark.points, mark.thick)
    : around([mark.from, mark.to], mark.thick * 1.5);
};

/** Moves a mark. */
export const moveMark = (mark: Mark, across: number, down: number): Mark => {
  /** Moves one point. */
  const move = <P extends Point>(point: P): P => ({
    ...point,
    x: point.x + across,
    y: point.y + down,
  });
  if (mark.kind === "pen") return { ...mark, points: mark.points.map(move) };
  if (isLine(mark))
    return { ...mark, from: move(mark.from), to: move(mark.to) };
  return move(mark);
};

/** Keeps the middle of a mark on the picture, so that it can't get lost. */
export const keepMark = (mark: Mark, area: Rect, size: Size): Mark => {
  const [x, y] = [area.x + area.width / 2, area.y + area.height / 2];
  const [nearX, nearY] = [
    Math.min(size.width, Math.max(0, x)),
    Math.min(size.height, Math.max(0, y)),
  ];
  return nearX === x && nearY === y
    ? mark
    : moveMark(mark, nearX - x, nearY - y);
};

/** Gives the area between two corners. */
export const areaBetween = (a: Point, b: Point): Rect => ({
  x: Math.min(a.x, b.x),
  y: Math.min(a.y, b.y),
  width: Math.abs(a.x - b.x),
  height: Math.abs(a.y - b.y),
});

/** Measures how far a point is from a line between two others. */
const farFrom = (point: Point, a: Point, b: Point): number => {
  const [across, down] = [b.x - a.x, b.y - a.y];
  const long = across ** 2 + down ** 2;
  const along = long
    ? ((point.x - a.x) * across + (point.y - a.y) * down) / long
    : 0;
  const t = Math.min(1, Math.max(0, along));
  return Math.hypot(point.x - a.x - across * t, point.y - a.y - down * t);
};

/** Tells whether a point is on a mark, or at most `slack` away from it. */
export const isOn = (
  mark: Mark,
  area: Rect,
  point: Point,
  slack: number,
): boolean => {
  if (isLine(mark))
    return farFrom(point, mark.from, mark.to) <= mark.thick + slack;
  if (mark.kind === "pen")
    return mark.points.some(
      (at, index) =>
        farFrom(point, mark.points[Math.max(0, index - 1)], at) <=
        mark.thick + slack,
    );
  const middle = { x: area.x + area.width / 2, y: area.y + area.height / 2 };
  const turn = mark.kind === "text" ? (-mark.angle * Math.PI) / 180 : 0;
  const [dx, dy] = [point.x - middle.x, point.y - middle.y];
  const x = Math.abs(dx * Math.cos(turn) - dy * Math.sin(turn));
  const y = Math.abs(dx * Math.sin(turn) + dy * Math.cos(turn));
  return x <= area.width / 2 + slack && y <= area.height / 2 + slack;
};

/** Points where a mark can be taken to change its size. */
export const handlesOf = (mark: Mark, area: Rect): Point[] => {
  if (isLine(mark)) return [mark.from, mark.to];
  if (mark.kind === "pen") return [];
  return [{ x: area.x + area.width, y: area.y + area.height }];
};

/** Changes the size of a mark by pulling one of its handles to a point. */
export const pullMark = (
  mark: Mark,
  handle: number,
  to: Point,
  area: Rect,
): Mark => {
  if (isLine(mark)) return handle ? { ...mark, to } : { ...mark, from: to };
  if (isArea(mark)) return { ...mark, ...areaBetween(mark, to) };
  if (mark.kind === "pen") return mark;
  // Text and steps grow around their middle.
  const before = Math.hypot(area.width, area.height) / 2;
  const after = Math.hypot(to.x - mark.x, to.y - mark.y);
  return { ...mark, size: Math.max(6, mark.size * (after / before)) };
};

/** Works out the outline of an arrow with a head that suits its thickness. */
export const arrowOutline = ({ from, to, thick }: LineMark): Point[] => {
  const long = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const [ux, uy] = [(to.x - from.x) / long, (to.y - from.y) / long];
  const head = Math.min(long, thick * 4);
  const wide = head * 0.55;
  /** Goes along the arrow and then sideways. */
  const at = (along: number, aside: number): Point => ({
    x: from.x + ux * along - uy * aside,
    y: from.y + uy * along + ux * aside,
  });
  // The tail is thinner, which shows the direction even without the head.
  const neck = long - head * 0.86;
  return [
    at(0, thick * 0.22),
    at(neck, thick * 0.5),
    at(long - head, wide),
    at(long, 0),
    at(long - head, -wide),
    at(neck, -thick * 0.5),
    at(0, -thick * 0.22),
  ];
};
