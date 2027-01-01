import { describe, expect, it } from "vitest";

import {
  axisLabels,
  buildChartData,
  chartRows,
  formatLabel,
  formatTick,
  formatValue,
  niceTicks,
  rangeTicks,
  suggestChart,
  type ChartOptions,
} from "./logic";

const table = {
  headers: ["city", "amount", "qty"],
  rows: [
    ["Pune", "100", "1"],
    ["Delhi", "₹1,000", "2"],
    ["Pune", "50", "x"],
    ["Goa", "", "3"],
    ["", "25", "1"],
  ],
};

const base: ChartOptions = {
  kind: "column",
  x: 0,
  ys: [1],
  aggregate: "sum",
  sort: "data",
  top: null,
};

describe("buildChartData", () => {
  it("sums by category in first-seen order", () => {
    expect(buildChartData(table, base)).toEqual({
      kind: "category",
      xName: "city",
      categories: ["Pune", "Delhi", "Goa", "(blank)"],
      series: [{ name: "amount", values: [150, 1000, null, 25] }],
      skipped: 0,
      folded: 0,
    });
  });

  it("averages, counts, sorts and reports skipped cells", () => {
    const average = buildChartData(table, {
      ...base,
      ys: [1, 2],
      aggregate: "average",
      sort: "value-desc",
    });
    expect(average).toMatchObject({
      categories: ["Delhi", "Pune", "(blank)", "Goa"],
      series: [
        { name: "amount", values: [1000, 75, 25, null] },
        { name: "qty", values: [2, 1, 1, 3] },
      ],
      skipped: 1,
    });
    expect(
      buildChartData(table, { ...base, aggregate: "count", sort: "label" }),
    ).toMatchObject({
      categories: ["(blank)", "Delhi", "Goa", "Pune"],
      series: [{ name: "Rows", values: [1, 1, 1, 2] }],
    });
  });

  it("folds the tail into Other when values can be added", () => {
    expect(
      buildChartData(table, { ...base, sort: "value-desc", top: 2 }),
    ).toMatchObject({
      categories: ["Delhi", "Other"],
      series: [{ values: [1000, 175] }],
      folded: 3,
    });
    expect(
      buildChartData(table, { ...base, aggregate: "average", top: 2 }),
    ).toMatchObject({ categories: ["Pune", "Delhi"], folded: 2 });
  });

  it("keeps raw rows and builds scatter points", () => {
    expect(
      buildChartData(table, { ...base, kind: "line", aggregate: "none" }),
    ).toMatchObject({
      categories: ["Pune", "Delhi", "Pune", "Goa", "(blank)"],
      series: [{ values: [100, 1000, 50, null, 25] }],
    });
    expect(
      buildChartData(table, { ...base, kind: "scatter", x: 2, ys: [1] }),
    ).toEqual({
      kind: "scatter",
      xName: "qty",
      series: [
        {
          name: "amount",
          points: [
            { x: 1, y: 100, row: 1 },
            { x: 2, y: 1000, row: 2 },
            { x: 1, y: 25, row: 5 },
          ],
        },
      ],
      skipped: 2,
      cut: 0,
    });
  });

  it("counts every raw row that isn't shown", () => {
    const rows = Array.from({ length: 1500 }, (_, index) => [`r${index}`, "1"]);
    expect(
      buildChartData(
        { headers: ["a", "b"], rows },
        { ...base, aggregate: "none" },
      ),
    ).toMatchObject({ folded: 1300 });
  });
});

describe("axis helpers", () => {
  it("makes round ticks from zero", () => {
    expect(niceTicks(0, 1000)).toEqual([0, 200, 400, 600, 800, 1000]);
    expect(niceTicks(-30, 70)).toEqual([-40, -20, 0, 20, 40, 60, 80]);
    expect(niceTicks(0, 0)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
  });

  it("makes ticks over a range for scatter", () => {
    expect(rangeTicks(12, 48)).toEqual([10, 20, 30, 40, 50]);
    expect(rangeTicks(1, 4)).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("shortens ISO dates for the axis", () => {
    expect(axisLabels(["2026-11-01", "2026-11-30"])).toEqual([
      "1 Nov",
      "30 Nov",
    ]);
    expect(axisLabels(["2025-12-31", "2026-01-01"])).toEqual([
      "Dec 2025",
      "Jan 2026",
    ]);
    expect(axisLabels(["Pune", "2026-11-01"])).toEqual(["Pune", "2026-11-01"]);
  });

  it("formats ticks in full or compact", () => {
    expect(formatTick(2500, false)).toBe("2,500");
    expect(formatTick(25000, true)).toBe("25K");
    expect(formatTick(1250000, true)).toBe("1.25M");
    expect(formatTick(0.0025, false)).toBe("0.0025");
    expect(formatLabel(1_234_567)).toBe("1.23M");
    expect(formatLabel(999_999)).toBe("1M");
    expect(formatValue(0.004)).toBe("0.004");
    expect(formatTick(0.5, true)).toBe("0.5");
  });
});

describe("suggestChart and chartRows", () => {
  it("pairs the first text column with the first number column", () => {
    expect(suggestChart(table)).toEqual({ x: 0, ys: [1] });
  });

  it("writes rows for the table view", () => {
    expect(chartRows(buildChartData(table, { ...base, top: 2 }))).toEqual([
      ["", "amount"],
      ["Pune", "150"],
      ["Other", "1025"],
    ]);
  });
});
