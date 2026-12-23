import { describe, expect, it } from "vitest";

import { findSeam, type Rows } from "./seam";

const columns = 48;

/** Gives numbers that look random but are the same each time. */
const noise = (seed: number): number =>
  Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1;

/** Makes a long page: lines of text with empty space between them. */
const page = Array.from({ length: 3000 }, (_, row) =>
  Array.from({ length: columns }, (_, column) =>
    row % 30 < 14 ? Math.floor(noise(row * 97 + column) * 200) : 250,
  ),
);
/** Makes a bar that stays in place. */
const bar = (height: number, seed: number) =>
  Array.from({ length: height }, (_, row) =>
    Array.from({ length: columns }, (_, column) =>
      Math.floor(noise(seed + row * 31 + column) * 120),
    ),
  );
/** Turns rows into the form the search takes. */
const toRows = (rows: readonly number[][]): Rows => ({
  data: Uint8Array.from(rows.flat()),
  columns,
  count: rows.length,
});
/** Shows a part of the page between a header and a footer. */
const shot = (from: number, to: number, head = 0, foot = 0) =>
  toRows([...bar(head, 5), ...page.slice(from, to), ...bar(foot, 900)]);

describe("findSeam", () => {
  it("finds how far two screenshots overlap", () => {
    // Equal empty rows at the end may count as a bar, which comes to the same.
    const { bottom, top } = findSeam(shot(0, 800), shot(600, 1400))!;
    expect(bottom + top).toBe(200);
  });

  it("takes out bars that stay in place", () => {
    const seam = findSeam(shot(0, 700, 60, 80), shot(510, 1210, 60, 80));
    expect(seam).toEqual({ bottom: 80, top: 250 });
  });

  it("puts the page together without a missing or doubled row", () => {
    const [a, b] = [shot(0, 700, 60, 80), shot(333, 1033, 60, 80)];
    const { bottom, top } = findSeam(a, b)!;
    const joined = [
      ...a.data.slice(60 * columns, (a.count - bottom) * columns),
      ...b.data.slice(top * columns, (b.count - 80) * columns),
    ];
    expect(joined).toEqual(page.slice(0, 1033).flat());
  });

  it("lets a clock in the header differ", () => {
    const b = shot(500, 1200, 60, 0);
    for (let row = 10; row < 30; row += 1)
      for (let column = 0; column < 5; column += 1)
        b.data[row * columns + column] ^= 255;
    expect(findSeam(shot(0, 700, 60, 0), b)).toEqual({ bottom: 0, top: 260 });
  });

  it("finds nothing where nothing repeats", () => {
    expect(findSeam(shot(0, 700), shot(705, 1405))).toBeUndefined();
    expect(findSeam(shot(0, 700), shot(0, 700))).toBeUndefined();
    const empty = toRows(
      Array.from({ length: 300 }, () => new Array(columns).fill(250)),
    );
    expect(findSeam(shot(0, 700), empty)).toBeUndefined();
  });
});
