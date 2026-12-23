import type { Rect } from "../_kit/size-plan";

/** Most pieces at once. */
export const MOST = 100;

/** Divides a length into whole pixels without losing any. */
const divide = (length: number, parts: number): [number, number][] =>
  Array.from({ length: parts }, (_, part) => [
    Math.round((part * length) / parts),
    Math.round(((part + 1) * length) / parts),
  ]);

/** Cuts an area into a grid, row by row. */
export const planGrid = (area: Rect, columns: number, rows: number): Rect[] =>
  divide(area.height, rows).flatMap(([top, bottom]) =>
    divide(area.width, columns).map(([left, right]) => ({
      x: area.x + left,
      y: area.y + top,
      width: right - left,
      height: bottom - top,
    })),
  );

/** Makes an area divisible, so that all pieces get the same size. */
export const evenArea = (area: Rect, columns: number, rows: number): Rect => ({
  ...area,
  width: Math.max(columns, area.width - (area.width % columns)),
  height: Math.max(rows, area.height - (area.height % rows)),
});

/** Cuts an area into strips of a height; the last one takes what is left. */
export const planStrips = (area: Rect, height: number): Rect[] =>
  Array.from({ length: Math.ceil(area.height / height) }, (_, index) => ({
    x: area.x,
    y: area.y + index * height,
    width: area.width,
    height: Math.min(height, area.height - index * height),
  }));

/** Names the pieces, so that sorting by name keeps their order. */
export const nameOf = (
  stem: string,
  index: number,
  count: number,
  isReversed: boolean,
): string => {
  const number = isReversed ? count - index : index + 1;
  return `${stem}-${String(number).padStart(String(count).length, "0")}`;
};
