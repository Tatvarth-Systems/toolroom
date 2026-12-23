import { flip, type Size } from "../_kit/paper";
import {
  gridCells,
  placePage,
  scaleToFit,
  type Sheet,
} from "../_kit/sheet-plan";

export type Grid = { columns: number; rows: number };

export type LayoutOptions = {
  /** Upright paper in points. */
  paper: Size;
  /** A number of pages for each sheet, or an exact grid. */
  grid: number | Grid;
  orientation: "auto" | "portrait" | "landscape";
  /** Empty edge of the sheet and space between pages, in points. */
  margin: number;
  gap: number;
  /** Fills columns before rows. */
  down?: boolean;
  /** Starts each row on the right. */
  rightToLeft?: boolean;
  /** Fills a sheet with copies of one page. */
  repeat?: boolean;
  frames?: boolean;
  /** Lets pages turn sideways when they get larger that way. */
  mayTurn?: boolean;
};

/** Lists the grids that hold exactly this many pages. */
const gridsFor = (count: number): Grid[] =>
  Array.from({ length: count }, (_, index) => index + 1)
    .filter((columns) => count % columns === 0)
    .map((columns) => ({ columns, rows: count / columns }));

/** Finds the paper direction and grid that show a page as large as possible. */
export const chooseLayout = (
  size: Size,
  { paper, grid, orientation, margin, gap }: LayoutOptions,
): { sheet: Size; grid: Grid } => {
  const upright = paper.height >= paper.width ? paper : flip(paper);
  const sheets = {
    auto: [upright, flip(upright)],
    portrait: [upright],
    landscape: [flip(upright)],
  }[orientation];
  const grids = typeof grid === "number" ? gridsFor(grid) : [grid];
  const layouts = sheets.flatMap((sheet) =>
    grids.map((each) => ({
      sheet,
      grid: each,
      scale: scaleToFit(size, gridCells(sheet, each, { margin, gap })[0]),
    })),
  );
  return layouts.reduce((best, next) =>
    next.scale > best.scale * 1.001 ? next : best,
  );
};

/** Puts several pages on each sheet. */
export const planSheets = (
  sizes: readonly Size[],
  options: LayoutOptions,
): Sheet[] => {
  const { margin, gap, down, rightToLeft, repeat, frames, mayTurn } = options;
  const { sheet, grid } = chooseLayout(sizes[0], options);
  const { columns, rows } = grid;
  const cells = gridCells(sheet, grid, { margin, gap });
  /** Finds the cell of the page that comes at this place on a sheet. */
  const cellAt = (index: number) => {
    const [column, row] = down
      ? [Math.floor(index / rows), index % rows]
      : [index % columns, Math.floor(index / columns)];
    return cells[row * columns + (rightToLeft ? columns - 1 - column : column)];
  };
  const pages = sizes.map((_, page) => page);
  const groups = repeat
    ? pages.map((page) => cells.map(() => page))
    : Array.from(
        { length: Math.ceil(pages.length / cells.length) },
        (_, index) =>
          pages.slice(index * cells.length, (index + 1) * cells.length),
      );
  return groups.map((group) => {
    const items = group.map((page, index) =>
      placePage(page, sizes[page], cellAt(index), { mayTurn }),
    );
    return {
      ...sheet,
      items,
      frames: frames ? items.map(({ box }) => box) : undefined,
    };
  });
};
