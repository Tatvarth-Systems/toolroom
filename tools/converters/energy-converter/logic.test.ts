import { describe, expect, it } from "vitest";

import { convert, readMeasure, unitById } from "../_kit/units";
import { ENERGY_UNITS } from "./logic";

/** Converts between two unit ids. */
const between = (value: number, from: string, to: string): number =>
  convert(value, unitById(ENERGY_UNITS, from), unitById(ENERGY_UNITS, to));

describe("energy-converter", () => {
  // Published figures, and every worked example used in the article.
  it.each([
    [100, "kcal", "kj", 418.4],
    [1, "kwh", "j", 3600000],
    [1, "kwh", "btu", 3412.14],
    [1, "kwh", "kcal", 860.421],
    [2000, "kcal", "kwh", 2.32444],
    [1, "therm", "kwh", 29.3071],
    [1, "ftlb", "j", 1.355818],
    [1, "btu", "j", 1055.056],
    [1, "kcal", "cal", 1000],
  ] as const)("%d %s to %s", (value, from, to, expected) => {
    const result = between(value, from, to);
    expect(Math.abs(result / expected - 1)).toBeLessThan(1e-4);
    expect(between(result, to, from) / value).toBeCloseTo(1, 9);
  });

  it("has unique unit ids and symbols", () => {
    expect(new Set(ENERGY_UNITS.map((u) => u.id)).size).toBe(
      ENERGY_UNITS.length,
    );
    expect(new Set(ENERGY_UNITS.map((u) => u.symbol)).size).toBe(
      ENERGY_UNITS.length,
    );
  });
});

describe("typed energy", () => {
  it.each([
    ["250 calories", "kcal"],
    ["250 cal", "cal"],
    ["3 units", "kwh"],
    ["5 ft-lb", "ftlb"],
    ["12 kwh", "kwh"],
  ])("reads %s", (text, id) =>
    expect(
      readMeasure(text, ENERGY_UNITS, ENERGY_UNITS[0]).measure?.unit.id,
    ).toBe(id),
  );
});

it.each([
  ["250 Cal", "kcal"],
  ["250 cal", "cal"],
  ["100 watt-hours", "wh"],
  ["1 foot-pound", "ftlb"],
  ["1 kilocalorie", "kcal"],
])("reads the unit in %s", (text, id) =>
  expect(
    readMeasure(text, ENERGY_UNITS, ENERGY_UNITS[0]).measure?.unit.id,
  ).toBe(id),
);
