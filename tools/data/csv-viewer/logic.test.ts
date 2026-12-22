import { describe, expect, it } from "vitest";

import { columnStats, filterRows } from "./logic";

const table = {
  headers: ["name", "city"],
  rows: [
    ["Asha", "Pune"],
    ["Ben", "Delhi"],
    ["Chitra", "pune"],
  ],
};

describe("filterRows", () => {
  it("matches any column without regard to case", () => {
    expect(filterRows(table, "PUNE", -1)).toEqual([0, 2]);
  });

  it("matches one column only", () => {
    expect(filterRows(table, "a", 0)).toEqual([0, 2]);
    expect(filterRows(table, "a", 1)).toEqual([]);
  });

  it("returns every row for an empty query", () => {
    expect(filterRows(table, "  ", -1)).toEqual([0, 1, 2]);
  });
});

describe("columnStats", () => {
  it("counts empty, unique and common values", () => {
    const stats = columnStats(["Pune", "", "Delhi", "Pune", " "]);
    expect(stats).toMatchObject({
      type: "text",
      filled: 3,
      empty: 2,
      unique: 2,
    });
    expect(stats.top).toEqual([
      { value: "Pune", count: 2 },
      { value: "Delhi", count: 1 },
    ]);
    expect(stats.numbers).toBeUndefined();
  });

  it("works out the numeric range, reading rupee and grouped amounts", () => {
    const stats = columnStats(["₹1,200", "300", "1,00,000.50"]);
    expect(stats.numbers).toEqual({
      count: 3,
      min: 300,
      max: 100000.5,
      sum: 101500.5,
      mean: 101500.5 / 3,
    });
  });

  it("handles an all-empty column", () => {
    expect(columnStats(["", ""])).toMatchObject({
      type: "empty",
      filled: 0,
      shortest: 0,
      longest: 0,
    });
  });
});
