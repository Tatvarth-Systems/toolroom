import { expect, it } from "vitest";

import { chartSheets } from "./chart-sheets";
import { buildChart } from "./logic";

const TANK = { shape: "lying", diameter: 2.105, length: 5.8, end: 0 } as const;

it("runs from empty to full, with a last short step", () => {
  const lines = buildChart(TANK, 2.105, 10);
  expect(lines).toHaveLength(212);
  expect(lines[0]).toEqual({ dip: 0, litres: 0 });
  expect(lines[210].dip).toBe(2100);
  expect(lines[211].dip).toBe(2105);
  expect(lines[211].litres).toBeCloseTo((Math.PI / 4) * 2.105 ** 2 * 5800, 3);
  expect(buildChart(TANK, 2.1, 10)).toHaveLength(211);
});

it("refuses charts that are too long", () => {
  expect(buildChart(TANK, 30, 1)).toEqual([]);
});

it("puts every line on a sheet", () => {
  const lines = buildChart(TANK, 2.105, 5);
  const sheets = chartSheets(lines, "Tank 1", "Diameter 2.105 m");
  expect(sheets.length).toBeGreaterThan(1);
  const text = sheets.map(({ svg }) => svg).join("");
  expect(text.match(/data-line/g)).toHaveLength(lines.length);
});
