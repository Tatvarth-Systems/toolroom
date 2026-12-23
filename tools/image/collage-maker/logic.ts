import type { Rect, Size } from "../_kit/size-plan";

/** Pictures in rows, or in columns, with how much room each row or column gets. */
export type Template = {
  way: "rows" | "columns";
  counts: readonly number[];
  weights: readonly number[];
};

/** Most pictures on one collage. */
export const MOST = 24;

/** Spreads pictures over rows as evenly as possible, with the fuller rows last. */
const spread = (count: number, rows: number): number[] =>
  Array.from({ length: rows }, (_, row) => Math.floor((count + row) / rows));

/** Lists layouts for a number of pictures, the most even one first. */
export const templatesFor = (count: number): Template[] => {
  if (count < 1) return [];
  /** Makes rows or columns of the same size. */
  const even = (way: Template["way"], counts: readonly number[]) => ({
    way,
    counts,
    weights: counts.map(() => 1),
  });
  const root = Math.sqrt(count);
  const near = [
    Math.round(root),
    Math.floor(root),
    Math.ceil(root),
    Math.round(root) + 1,
  ].filter((rows) => rows >= 1 && rows <= count);
  const list: Template[] = [];
  for (const rows of near) {
    const counts = spread(count, rows);
    list.push(even("rows", counts), even("columns", counts));
    list.push(
      even("rows", counts.toReversed()),
      even("columns", counts.toReversed()),
    );
  }
  // One large picture with the others in a strip beside, below or above it.
  if (count >= 3 && count <= 7)
    for (const way of ["columns", "rows"] as const)
      list.push(
        { way, counts: [1, count - 1], weights: [2, 1] },
        { way, counts: [count - 1, 1], weights: [1, 2] },
      );
  if (count <= 5) list.push(even("rows", [count]), even("columns", [count]));
  const seen = new Set<string>();
  return list.filter((template) => {
    const { way, counts, weights } = template;
    // Rows and columns of one picture each are the same as one column or row.
    const isTurned = counts.every((own) => own === 1);
    const key = isTurned
      ? `${way === "rows" ? "columns" : "rows"} ${counts.length}`
      : `${way} ${counts} ${counts.length > 1 ? weights : ""}`;
    /** Two layouts that are a plain grid look alike in rows and in columns. */
    const isGrid = counts.every((own) => own === counts[0]);
    const look =
      isGrid && new Set(weights).size === 1
        ? way === "rows"
          ? `grid ${counts[0]} ${counts.length}`
          : `grid ${counts.length} ${counts[0]}`
        : key;
    return !seen.has(look) && seen.add(look);
  });
};

/** Divides a length into parts with gaps between them, in whole pixels. */
const divide = (
  start: number,
  length: number,
  weights: readonly number[],
  gap: number,
): { at: number; size: number }[] => {
  const room = length - gap * (weights.length - 1);
  const total = weights.reduce((a, b) => a + b, 0);
  let sum = 0;
  return weights.map((weight, index) => {
    const from = Math.round(start + (room * sum) / total + gap * index);
    sum += weight;
    const to = Math.round(start + (room * sum) / total + gap * index);
    return { at: from, size: Math.max(1, to - from) };
  });
};

/** Works out where each picture goes. */
export const cellsOf = (
  { way, counts, weights }: Template,
  { width, height }: Size,
  gap: number,
  margin: number,
): Rect[] => {
  const [inner, across] =
    way === "rows"
      ? [height - 2 * margin, width - 2 * margin]
      : [width - 2 * margin, height - 2 * margin];
  return divide(margin, inner, weights, gap).flatMap((band, index) =>
    divide(margin, across, new Array(counts[index]).fill(1), gap).map((cell) =>
      way === "rows"
        ? { x: cell.at, y: band.at, width: cell.size, height: band.size }
        : { x: band.at, y: cell.at, width: band.size, height: cell.size },
    ),
  );
};

/** Which part of a picture shows in its cell. */
export type View = { x: number; y: number; zoom: number };

export const CENTERED: View = { x: 0.5, y: 0.5, zoom: 1 };

/** Moves the part that shows by a share of the cell, as if the picture was pushed. */
export const pushView = (
  view: View,
  picture: Size,
  cell: Size,
  across: number,
  down: number,
): View => {
  const scale =
    Math.min(picture.width / cell.width, picture.height / cell.height) /
    view.zoom;
  /** Moves along one side, where there is something hidden. */
  const push = (at: number, whole: number, own: number, by: number) => {
    const hidden = whole - own * scale;
    return hidden > 0.01
      ? Math.min(1, Math.max(0, at - (by * own * scale) / hidden))
      : at;
  };
  return {
    ...view,
    x: push(view.x, picture.width, cell.width, across),
    y: push(view.y, picture.height, cell.height, down),
  };
};
