import { describe, expect, it } from "vitest";

import { convert, readMeasure, unitById } from "../_kit/units";
import { WEIGHT_UNITS, weightExtras } from "./logic";

/** Converts between two unit ids. */
const between = (value: number, from: string, to: string): number =>
  convert(value, unitById(WEIGHT_UNITS, from), unitById(WEIGHT_UNITS, to));

describe("weight-converter", () => {
  // Published figures, and every worked example used in the article.
  it.each([
    [1, "kg", "lb", 2.20462],
    [70, "kg", "lb", 154.324],
    [50, "lb", "kg", 22.6796],
    [1, "tola", "g", 11.6638],
    [1, "ozt", "g", 31.1035],
    [1, "st", "kg", 6.35029318],
    [1, "quintal", "kg", 100],
    [1, "us-ton", "kg", 907.185],
    [1, "uk-ton", "kg", 1016.047],
    [5, "ct", "g", 1],
  ] as const)("%d %s to %s", (value, from, to, expected) => {
    const result = between(value, from, to);
    expect(Math.abs(result - expected)).toBeLessThanOrEqual(
      Math.abs(expected) * 1e-4 + 1e-9,
    );
    expect(between(result, to, from)).toBeCloseTo(value, 8);
  });

  it("has unique unit ids and symbols", () => {
    expect(new Set(WEIGHT_UNITS.map((u) => u.id)).size).toBe(
      WEIGHT_UNITS.length,
    );
    expect(new Set(WEIGHT_UNITS.map((u) => u.symbol)).size).toBe(
      WEIGHT_UNITS.length,
    );
  });
});

describe("weights in two units", () => {
  it("shows pounds and ounces, and stone for adults", () => {
    expect(weightExtras(1)[0].value).toBe("2 lb 3.27 oz");
    expect(weightExtras(70).map((item) => item.label)).toEqual([
      "Pounds and ounces",
      "Stone and pounds",
    ]);
    expect(weightExtras(70)[1].value).toBe("11 st 0.3 lb");
  });

  it("reads mixed weights", () => {
    const kg = unitById(WEIGHT_UNITS, "kg");
    const { measure } = readMeasure("7 lb 6 oz", WEIGHT_UNITS, kg);
    expect(measure && convert(measure.value, measure.unit, kg)).toBeCloseTo(
      3.3452,
      4,
    );
    expect(
      readMeasure("2 kg 500 g", WEIGHT_UNITS, kg).measure?.value,
    ).toBeCloseTo(2.5, 12);
  });
});

it.each([
  ["1 Mg", "t"],
  ["1 mg", "mg"],
  ["5 μg", "ug"],
])("reads the unit in %s", (text, id) =>
  expect(
    readMeasure(text, WEIGHT_UNITS, WEIGHT_UNITS[0]).measure?.unit.id,
  ).toBe(id),
);
