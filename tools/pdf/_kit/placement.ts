/** A box in the coordinates of a page, in points from its lower left corner. */
export type Box = { x: number; y: number; width: number; height: number };

/** A part of a page as people see it, in fractions from the top left corner. */
export type View = { left: number; top: number; right: number; bottom: number };

/** A page of a new file: a whole old page, or the part of it that is seen. */
export type Cut = { page: number; view?: View };

/** All of a page. */
export const WHOLE: View = { left: 0, top: 0, right: 1, bottom: 1 };

/** Finds the box on the page that belongs to a part of what is seen, for a page turned clockwise by 0, 90, 180 or 270 degrees. */
export const boxFromView = (
  { x, y, width, height }: Box,
  turn: number,
  { left, top, right, bottom }: View,
): Box => {
  const [x0, x1, y0, y1] =
    turn === 90
      ? [top, bottom, left, right]
      : turn === 180
        ? [1 - right, 1 - left, top, bottom]
        : turn === 270
          ? [1 - bottom, 1 - top, 1 - right, 1 - left]
          : [left, right, 1 - bottom, 1 - top];
  return {
    x: x + x0 * width,
    y: y + y0 * height,
    width: (x1 - x0) * width,
    height: (y1 - y0) * height,
  };
};
