import { describe, expect, it } from "vitest";

import {
  formatPivotCell,
  measureLabel,
  pivotTable,
  suggestPivot,
  type PivotOptions,
} from "./logic";

const table = {
  headers: ["city", "channel", "amount", "customer"],
  rows: [
    ["Pune", "Web", "100", "Asha"],
    ["Pune", "Store", "₹1,000", "Ravi"],
    ["Delhi", "Web", "50", "Asha"],
    ["Delhi", "Web", "n/a", "Neha"],
    ["", "Store", "25", "Ravi"],
  ],
};

const base: PivotOptions = {
  rows: [0],
  column: null,
  measures: [{ column: 2, aggregate: "sum" }],
  totals: true,
  sort: "label",
};

describe("pivotTable", () => {
  it("counts a skipped cell once, however many values read it", () => {
    const measures = (["sum", "average", "min", "max"] as const).map(
      (aggregate) => ({ column: 2, aggregate }),
    );
    expect(pivotTable(table, { ...base, measures })).toMatchObject({
      skipped: 1,
    });
  });

  it("sums by group, with a blank group, a total row and skipped text", () => {
    expect(pivotTable(table, base)).toEqual({
      ok: true,
      headers: ["city", "Sum of amount"],
      rows: [
        ["(blank)", 25],
        ["Delhi", 50],
        ["Pune", 1100],
        ["Total", 1175],
      ],
      labels: 1,
      groups: 3,
      skipped: 1,
    });
  });

  it("builds a cross-tab with row and column totals", () => {
    const result = pivotTable(table, {
      ...base,
      column: 1,
      measures: [{ column: null, aggregate: "count" }],
    });
    expect(result).toMatchObject({
      headers: ["city", "Store", "Web", "Total"],
      rows: [
        ["(blank)", 1, 0, 1],
        ["Delhi", 0, 2, 2],
        ["Pune", 1, 1, 2],
        ["Total", 2, 3, 5],
      ],
    });
  });

  it("handles several measures, averages, distinct counts and sorting by value", () => {
    const result = pivotTable(table, {
      ...base,
      totals: false,
      sort: "value-desc",
      measures: [
        { column: 2, aggregate: "average" },
        { column: 3, aggregate: "distinct" },
        { column: 2, aggregate: "max" },
      ],
    });
    expect(result).toMatchObject({
      headers: [
        "city",
        "Average of amount",
        "Distinct count of customer",
        "Max of amount",
      ],
      rows: [
        ["Pune", 550, 2, 1000],
        ["Delhi", 50, 2, 50],
        ["(blank)", 25, 1, 25],
      ],
    });
  });

  it("labels each measure under each column value when there are several", () => {
    const result = pivotTable(table, {
      ...base,
      rows: [],
      column: 1,
      totals: false,
      measures: [
        { column: null, aggregate: "count" },
        { column: 2, aggregate: "sum" },
      ],
    });
    expect(result).toMatchObject({
      headers: [
        "",
        "Store · Count of rows",
        "Store · Sum of amount",
        "Web · Count of rows",
        "Web · Sum of amount",
      ],
      rows: [["All rows", 2, 1025, 3, 150]],
    });
  });

  it("refuses a column with too many values and an empty measure list", () => {
    const many = {
      headers: ["id"],
      rows: Array.from({ length: 70 }, (_, index) => [String(index)]),
    };
    expect(
      pivotTable(many, {
        ...base,
        rows: [],
        column: 0,
        measures: [{ column: null, aggregate: "count" }],
      }),
    ).toMatchObject({
      ok: false,
    });
    expect(pivotTable(table, { ...base, measures: [] })).toEqual({
      ok: false,
      error: "Add at least one value to calculate.",
    });
  });
});

describe("helpers", () => {
  it("labels measures and formats cells", () => {
    expect(
      measureLabel({ column: null, aggregate: "count" }, table.headers),
    ).toBe("Count of rows");
    expect(
      measureLabel({ column: 2, aggregate: "average" }, table.headers),
    ).toBe("Average of amount");
    expect(formatPivotCell(1 / 3)).toBe("0.33");
    expect(formatPivotCell(null)).toBe("");
    expect(formatPivotCell(1200)).toBe("1200");
  });

  it("suggests a category to group by and a number to sum", () => {
    expect(suggestPivot(table)).toEqual({
      rows: [0],
      measures: [{ column: 2, aggregate: "sum" }],
    });
  });
});
