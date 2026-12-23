/** Rows of a screenshot, each boiled down to a few gray values. */
export type Rows = { data: Uint8Array; columns: number; count: number };

/** What to cut off between two screenshots that show parts of the same page. */
export type Seam = {
  /** Rows at the bottom of the first, such as a navigation bar. */
  bottom: number;
  /** Rows at the top of the second: its header and what the first one already shows. */
  top: number;
};

/** Values up to this far apart count as the same. */
const CLOSE = 14;
/** Share of a row that may differ, for a clock, a scroll bar or a floating button. */
const LOOSE = 0.16;
/** Share of the rows that may differ in an overlap. */
const MISSES = 0.03;
/** Fewest rows that count as an overlap. */
const LEAST = 24;

/** Tells whether two rows look alike. */
const isSame = (a: Rows, row: number, b: Rows, other: number): boolean => {
  const { columns } = a;
  const most = columns * LOOSE;
  let far = 0;
  for (let i = 0; i < columns; i += 1)
    if (
      Math.abs(a.data[row * columns + i] - b.data[other * columns + i]) >
        CLOSE &&
      ++far > most
    )
      return false;
  return true;
};

/** Marks the rows on which something can be recognised, unlike empty space. */
const findDetail = ({ data, columns, count }: Rows): Uint8Array =>
  Uint8Array.from({ length: count }, (_, row) => {
    const values = data.subarray(row * columns, (row + 1) * columns);
    let [low, high] = [255, 0];
    for (const value of values) {
      low = Math.min(low, value);
      high = Math.max(high, value);
    }
    return high - low > 2 * CLOSE ? 1 : 0;
  });

/** Finds what two screenshots of the same scrolled page have in common. Gives nothing when they don't overlap. */
export const findSeam = (a: Rows, b: Rows): Seam | undefined => {
  if (a.columns !== b.columns) return undefined;
  const short = Math.min(a.count, b.count);
  // Bars that stay in place while the page scrolls.
  let head = 0;
  while (head < short && isSame(a, head, b, head)) head += 1;
  // The same picture twice, or two empty ones.
  if (head > short * 0.9) return undefined;
  let foot = 0;
  while (
    foot < short - head &&
    isSame(a, a.count - 1 - foot, b, b.count - 1 - foot)
  )
    foot += 1;
  const detail = findDetail(b);
  const end = a.count - foot;
  const most = Math.min(end - head, b.count - foot - head);
  for (let size = most; size >= LEAST; size -= 1) {
    let misses = 0;
    let seen = 0;
    const allowed = size * MISSES;
    for (let row = 0; row < size && misses <= allowed; row += 1) {
      if (!isSame(a, end - size + row, b, head + row)) misses += 1;
      else seen += detail[head + row];
    }
    // Empty space fits everywhere, so it proves nothing.
    if (misses <= allowed && seen >= LEAST / 2)
      return { bottom: foot, top: head + size };
  }
  return undefined;
};
