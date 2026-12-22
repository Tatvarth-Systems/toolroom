import { describe, expect, it } from "vitest";

import { convert, readMeasure, unitById } from "../_kit/units";
import { POWER_UNITS, powerExtras } from "./logic";

/** Converts between two unit ids. */
const between = (value: number, from: string, to: string): number =>
  convert(value, unitById(POWER_UNITS, from), unitById(POWER_UNITS, to));

describe("power-converter", () => {
  // Published figures, and every worked example used in the article.
  it.each([
    [1, "hp", "w", 745.6999],
    [1, "ps", "w", 735.49875],
    [100, "ps", "hp", 98.632],
    [5, "hp", "kw", 3.7285],
    [1.5, "tr", "btuh", 18000],
    [1.5, "tr", "kw", 5.27528],
    [1, "tr", "w", 3516.853],
    [1, "btuh", "w", 0.2930711],
  ] as const)("%d %s to %s", (value, from, to, expected) => {
    const result = between(value, from, to);
    expect(Math.abs(result / expected - 1)).toBeLessThan(1e-4);
    expect(between(result, to, from) / value).toBeCloseTo(1, 9);
  });

  it("has unique unit ids and symbols", () => {
    expect(new Set(POWER_UNITS.map((u) => u.id)).size).toBe(POWER_UNITS.length);
    expect(new Set(POWER_UNITS.map((u) => u.symbol)).size).toBe(
      POWER_UNITS.length,
    );
  });
});

describe("power extras and typed ratings", () => {
  it("counts electricity units", () => {
    expect(powerExtras(2000).map((item) => item.value)).toEqual([
      "2 kWh (units)",
      "480 kWh (units)",
    ]);
    expect(powerExtras(0)).toEqual([]);
  });

  it("reads ratings as people write them", () => {
    const id = (text: string) =>
      readMeasure(text, POWER_UNITS, POWER_UNITS[0]).measure?.unit.id;
    expect(id("1.5 ton")).toBe("tr");
    expect(id("18000 BTU")).toBe("btuh");
    expect(id("100 bhp")).toBe("hp");
    expect(id("5 mW")).toBeUndefined();
  });
});
