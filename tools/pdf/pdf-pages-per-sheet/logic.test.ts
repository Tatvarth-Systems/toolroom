import { describe, expect, it } from "vitest";

import { paperSize } from "../_kit/paper";
import { chooseLayout, planSheets, type LayoutOptions } from "./logic";

const A4 = { width: 595.28, height: 841.89 };

const usual: LayoutOptions = {
  paper: paperSize("a4"),
  grid: 2,
  orientation: "auto",
  margin: 10,
  gap: 10,
};

describe("chooseLayout", () => {
  it("finds the paper direction that shows pages largest", () => {
    const two = chooseLayout(A4, usual);
    expect(two.grid).toEqual({ columns: 2, rows: 1 });
    expect(two.sheet.width).toBeGreaterThan(two.sheet.height);
    const four = chooseLayout(A4, { ...usual, grid: 4 });
    expect(four.grid).toEqual({ columns: 2, rows: 2 });
    expect(four.sheet.height).toBeGreaterThan(four.sheet.width);
    // Slides are wide, so two of them go above each other.
    const slides = chooseLayout({ width: 960, height: 540 }, usual);
    expect(slides.grid).toEqual({ columns: 1, rows: 2 });
  });
});

describe("planSheets", () => {
  /** Lists the pages of a sheet by row, from the left. */
  const read = (options: Partial<LayoutOptions>, count = 4) =>
    planSheets(Array(count).fill(A4), { ...usual, grid: 4, ...options }).map(
      ({ items }) =>
        items
          .toSorted((a, b) => b.box.y - a.box.y || a.box.x - b.box.x)
          .map(({ page }) => page + 1)
          .join(""),
    );

  it("fills sheets in the wanted order", () => {
    expect(read({}, 6)).toEqual(["1234", "56"]);
    expect(read({ down: true })).toEqual(["1324"]);
    expect(read({ rightToLeft: true })).toEqual(["2143"]);
    expect(read({ repeat: true }, 2)).toEqual(["1111", "2222"]);
  });

  it("keeps pages inside the margins", () => {
    for (const { box } of planSheets([A4, A4], usual)[0].items) {
      expect(box.x).toBeGreaterThanOrEqual(9.99);
      expect(box.y).toBeGreaterThanOrEqual(9.99);
    }
  });
});
