import { describe, expect, it } from "vitest";

import {
  profileColumn,
  profileRows,
  profileTable,
  quantile,
  summarizeNumbers,
} from "./logic";

describe("quantile and summarizeNumbers", () => {
  it("interpolates quartiles", () => {
    expect(quantile([1, 2, 3, 4], 0.5)).toBe(2.5);
    expect(quantile([1, 2, 3, 4, 5], 0.25)).toBe(2);
  });

  it("summarises spread and finds outliers", () => {
    const summary = summarizeNumbers([10, 12, 11, 13, 12, 100]);
    expect(summary).toMatchObject({
      count: 6,
      min: 10,
      max: 100,
      sum: 158,
      median: 12,
      outliers: 1,
    });
    expect(summary?.histogram).toHaveLength(10);
    expect(
      summary?.histogram.reduce((total, bin) => total + bin.count, 0),
    ).toBe(6);
    expect(summary?.histogram[9].count).toBe(1);
    expect(summarizeNumbers([5])).toMatchObject({
      stdDev: 0,
      histogram: [{ from: 5, to: 5, count: 1 }],
    });
    expect(summarizeNumbers([])).toBeUndefined();
  });
});

describe("profileColumn", () => {
  it("reads rupee amounts with Indian grouping as numbers", () => {
    const profile = profileColumn("amount", [
      "₹1,25,000",
      "2,450",
      "899.50",
      "",
    ]);
    expect(profile).toMatchObject({
      type: "number",
      filled: 3,
      empty: 1,
      unique: 3,
    });
    expect(profile.numbers).toMatchObject({ min: 899.5, max: 125000 });
    expect(profile.notes).toContain(
      "Every value is unique, so this could be an ID or key.",
    );
  });

  it("spots mostly-numeric columns, categories and codes with leading zeros", () => {
    expect(profileColumn("qty", ["1", "2", "3", "4", "n/a"]).type).toBe(
      "mostly-numbers",
    );
    expect(profileColumn("qty", ["1", "2", "3", "4", "n/a"]).notes).toContain(
      "1 value isn't a number, such as “n/a”.",
    );
    const city = profileColumn("city", [
      "Pune",
      "Pune",
      "Delhi",
      "Delhi",
      "Goa",
      "Goa",
    ]);
    expect(city.notes).toContain(
      "Only 3 distinct values, so it works as a category for pivots and charts.",
    );
    expect(city.top[0]).toEqual({ value: "Delhi", count: 2 });
    const pins = profileColumn("code", ["0412", "0413"]);
    expect(pins.type).toBe("text");
    expect(pins.notes.some((note) => note.includes("start with 0"))).toBe(true);
  });

  it("finds date ranges, booleans and empty columns", () => {
    expect(
      profileColumn("joined", ["31/01/2026", "2026-02-03", "1 Mar 2026"]).dates,
    ).toEqual({
      min: "2026-01-31",
      max: "2026-03-01",
      count: 3,
    });
    expect(profileColumn("paid", ["yes", "no", "Yes"]).type).toBe("boolean");
    expect(profileColumn("notes", ["", " "]).type).toBe("empty");
  });
});

describe("profileTable and profileRows", () => {
  it("counts duplicates and empty cells and writes a report", () => {
    const profile = profileTable({
      headers: ["id", "city"],
      rows: [
        ["1", "Pune"],
        ["1", "Pune"],
        ["2", ""],
      ],
    });
    expect(profile).toMatchObject({
      rows: 3,
      columns: 2,
      emptyCells: 1,
      duplicateRows: 1,
    });
    const rows = profileRows(profile);
    expect(rows[0][0]).toBe("Column");
    expect(rows[1].slice(0, 9)).toEqual([
      "id",
      "number",
      "3",
      "0",
      "2",
      "1",
      "2",
      "1.33",
      "1",
    ]);
  });
});
