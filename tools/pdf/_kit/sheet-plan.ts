import { flip, type Size } from "./paper";
import { WHOLE, type Box, type View } from "./placement";

/** A page, or a part of one, put on a sheet. */
export type Placed = {
  page: number;
  /** The part that shows; all of the page when left out. */
  view?: View;
  /** Extra turn, clockwise in degrees. */
  turn?: number;
  /** Where it goes, in points from the lower left corner of the sheet. */
  box: Box;
};

/** A sheet of paper with pages on it. Sizes are in points. */
export type Sheet = Size & {
  items: readonly Placed[];
  /** Thin lines around some areas. */
  frames?: readonly Box[];
};

/** Gives the size of a part of a page as it is seen. */
export const viewSize = (
  { width, height }: Size,
  { left, top, right, bottom }: View = WHOLE,
): Size => ({ width: width * (right - left), height: height * (bottom - top) });

/** Tells how much something can grow until it fills an area. */
export const scaleToFit = (size: Size, area: Size): number =>
  Math.min(area.width / size.width, area.height / size.height);

/** Places something in the middle of an area, as large as possible or at a given scale. */
export const centerIn = (
  size: Size,
  area: Box,
  scale = scaleToFit(size, area),
): Box => {
  const [width, height] = [size.width * scale, size.height * scale];
  return {
    x: area.x + (area.width - width) / 2,
    y: area.y + (area.height - height) / 2,
    width,
    height,
  };
};

/** Places a page in an area, turning it by a quarter when it gets larger that way and that is allowed. */
export const placePage = (
  page: number,
  size: Size,
  area: Box,
  { view, mayTurn }: { view?: View; mayTurn?: boolean } = {},
): Placed => {
  const seen = viewSize(size, view);
  const turned =
    mayTurn && scaleToFit(flip(seen), area) > scaleToFit(seen, area) * 1.01;
  return {
    page,
    view,
    turn: turned ? 90 : 0,
    box: centerIn(turned ? flip(seen) : seen, area),
  };
};

/** Turns a whole sheet upside down. */
export const turnOver = (sheet: Sheet): Sheet => {
  /** Moves a box to the opposite corner. */
  const move = ({ x, y, width, height }: Box): Box => ({
    x: sheet.width - x - width,
    y: sheet.height - y - height,
    width,
    height,
  });
  return {
    ...sheet,
    items: sheet.items.map((item) => ({
      ...item,
      turn: ((item.turn ?? 0) + 180) % 360,
      box: move(item.box),
    })),
    frames: sheet.frames?.map(move),
  };
};

/** Divides a sheet into equal cells, listed row by row from the top left. */
export const gridCells = (
  { width, height }: Size,
  { columns, rows }: { columns: number; rows: number },
  { margin, gap }: { margin: number; gap: number },
): Box[] => {
  const cell = {
    width: (width - 2 * margin - gap * (columns - 1)) / columns,
    height: (height - 2 * margin - gap * (rows - 1)) / rows,
  };
  return Array.from({ length: columns * rows }, (_, index) => {
    const [column, row] = [index % columns, Math.floor(index / columns)];
    return {
      x: margin + column * (cell.width + gap),
      y: height - margin - cell.height - row * (cell.height + gap),
      ...cell,
    };
  });
};
