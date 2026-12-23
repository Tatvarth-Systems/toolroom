import type { Box } from "../_marks/marks";

/** A drawn page with four numbers for each dot. */
export type Picture = {
  width: number;
  height: number;
  data: Uint8ClampedArray;
};

/** Where two pictures of a page differ. */
export type LookReport = {
  /** Areas in dots of the first picture. */
  areas: Box[];
  /** How far the second page has moved against the first, in dots. */
  shift: { x: number; y: number };
};

/** Difference of a color, out of 255, from which a dot counts as changed. */
const VISIBLE = 70;

/** Side of the squares in which differences are counted, and the least dots that make one count. */
const CELL = { side: 8, dots: 3 };

/** Farthest a page may have moved, as a share of its size. Scanners rarely pull paper in more askew. */
const FARTHEST = 0.03;

/** Adds up how dark each row and each column of a picture is. */
const readProfiles = ({ width, height, data }: Picture) => {
  const rows = new Float64Array(height);
  const columns = new Float64Array(width);
  for (let y = 0, at = 0; y < height; y += 1)
    for (let x = 0; x < width; x += 1, at += 4) {
      const dark = 765 - data[at] - data[at + 1] - data[at + 2];
      rows[y] += dark;
      columns[x] += dark;
    }
  return { rows, columns };
};

/** Finds the move that brings two rows of sums closest together. Without a clear gain, it is none. */
const findMove = (a: Float64Array, b: Float64Array): number => {
  const most = Math.round(Math.max(a.length, b.length) * FARTHEST);
  /** Measures how far apart the sums are after a move. */
  const distance = (move: number) => {
    let sum = 0;
    const length = Math.min(a.length, b.length);
    for (let index = most; index < length - most; index += 1)
      sum += Math.abs(a[index] - b[index + move]);
    return sum;
  };
  const still = distance(0);
  let best = { move: 0, sum: still * 0.7 };
  for (let move = -most; move <= most; move += 1) {
    const sum = distance(move);
    if (sum < best.sum) best = { move, sum };
  }
  return best.move;
};

/** Joins marked squares that touch or nearly touch into areas. */
const joinCells = (cells: Uint8Array, across: number, down: number): Box[] => {
  const areas: Box[] = [];
  const seen = new Uint8Array(cells.length);
  const reach = 2;
  for (let start = 0; start < cells.length; start += 1) {
    if (!cells[start] || seen[start]) continue;
    seen[start] = 1;
    const queue = [start];
    let [left, right, top, bottom] = [across, 0, down, 0];
    while (queue.length) {
      const cell = queue.pop()!;
      const [x, y] = [cell % across, Math.floor(cell / across)];
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      for (
        let row = Math.max(0, y - 1);
        row <= Math.min(down - 1, y + 1);
        row += 1
      )
        for (
          let column = Math.max(0, x - reach);
          column <= Math.min(across - 1, x + reach);
          column += 1
        ) {
          const next = row * across + column;
          if (!cells[next] || seen[next]) continue;
          seen[next] = 1;
          queue.push(next);
        }
    }
    areas.push({
      x: left * CELL.side,
      y: top * CELL.side,
      width: (right - left + 1) * CELL.side,
      height: (bottom - top + 1) * CELL.side,
    });
  }
  return areas;
};

/** Finds the areas in which two pictures of a page differ. Edges that are only drawn a little differently don't count. */
export const compareLooks = (
  a: Picture,
  b: Picture,
  { lineUp = true }: { lineUp?: boolean } = {},
): LookReport => {
  const [width, height] = [
    Math.max(a.width, b.width),
    Math.max(a.height, b.height),
  ];
  const shift = { x: 0, y: 0 };
  if (lineUp && a.width === b.width && a.height === b.height) {
    const [first, second] = [readProfiles(a), readProfiles(b)];
    shift.x = findMove(first.columns, second.columns);
    shift.y = findMove(first.rows, second.rows);
  }
  /** Finds a dot in the data, or -1 where the picture has none. */
  const locate = (picture: Picture, x: number, y: number) =>
    x >= 0 && y >= 0 && x < picture.width && y < picture.height
      ? (y * picture.width + x) * 4
      : -1;
  /** Measures how much two dots differ. Outside of a picture there is white paper. */
  const differ = (from: Picture, at: number, to: Picture, other: number) => {
    let most = 0;
    for (let channel = 0; channel < 3; channel += 1) {
      const value = at < 0 ? 255 : from.data[at + channel];
      const against = other < 0 ? 255 : to.data[other + channel];
      most = Math.max(most, Math.abs(value - against));
    }
    return most;
  };
  /** Whether a dot has nothing like it at or around the same place in the other picture. */
  const isAlone = (
    from: Picture,
    at: number,
    to: Picture,
    x: number,
    y: number,
  ) => {
    for (let row = y - 1; row <= y + 1; row += 1)
      for (let column = x - 1; column <= x + 1; column += 1)
        if (differ(from, at, to, locate(to, column, row)) <= VISIBLE)
          return false;
    return true;
  };
  const [across, down] = [
    Math.ceil(width / CELL.side),
    Math.ceil(height / CELL.side),
  ];
  const counts = new Uint16Array(across * down);
  for (let y = 0; y < height; y += 1)
    for (let x = 0; x < width; x += 1) {
      const [left, top] = [x + shift.x, y + shift.y];
      const at = locate(a, x, y);
      const other = locate(b, left, top);
      // The edge that moved out of view has nothing to compare with.
      if ((shift.x || shift.y) && other < 0) continue;
      if (differ(a, at, b, other) <= VISIBLE) continue;
      if (isAlone(a, at, b, left, top) || isAlone(b, other, a, x, y))
        counts[
          Math.floor(y / CELL.side) * across + Math.floor(x / CELL.side)
        ] += 1;
    }
  return {
    areas: joinCells(
      Uint8Array.from(counts, (count) => Number(count >= CELL.dots)),
      across,
      down,
    ),
    shift,
  };
};
