import { describe, expect, it } from "vitest";

import { convert, readMeasure, unitById } from "../_kit/units";
import {
  checkTemperature,
  TEMPERATURE_UNITS,
  temperatureWorking,
} from "./logic";

/** Converts between two unit ids. */
const between = (value: number, from: string, to: string): number =>
  convert(
    value,
    unitById(TEMPERATURE_UNITS, from),
    unitById(TEMPERATURE_UNITS, to),
  );

describe("temperature-converter", () => {
  // Published figures, and every worked example used in the article.
  it.each([
    [100, "f", "c", 37.7778],
    [180, "c", "f", 356],
    [350, "f", "c", 176.667],
    [98.6, "f", "c", 37],
    [100.4, "f", "c", 38],
    [-40, "c", "f", -40],
    [25, "c", "f", 77],
    [20, "c", "k", 293.15],
    [100, "c", "r", 671.67],
  ] as const)("%d %s to %s", (value, from, to, expected) => {
    const result = between(value, from, to);
    expect(Math.abs(result - expected)).toBeLessThanOrEqual(
      Math.abs(expected) * 1e-4 + 1e-9,
    );
    expect(between(result, to, from)).toBeCloseTo(value, 8);
  });

  it("has unique unit ids and symbols", () => {
    expect(new Set(TEMPERATURE_UNITS.map((u) => u.id)).size).toBe(
      TEMPERATURE_UNITS.length,
    );
    expect(new Set(TEMPERATURE_UNITS.map((u) => u.symbol)).size).toBe(
      TEMPERATURE_UNITS.length,
    );
  });
});

describe("temperature rules", () => {
  const unit = (id: string) => unitById(TEMPERATURE_UNITS, id);

  it("rejects anything below absolute zero but allows absolute zero itself", () => {
    expect(checkTemperature(between(-300, "c", "k"))).toMatch(/absolute zero/);
    expect(checkTemperature(between(-459.67, "f", "k"))).toBeUndefined();
    expect(checkTemperature(between(-273.15, "c", "k"))).toBeUndefined();
  });

  it("shows the school formula both ways", () => {
    expect(temperatureWorking(37, unit("c"), unit("f"))).toEqual([
      { label: "Multiply by 9/5", sum: "37 × 9 ÷ 5", result: "66.6" },
      { label: "Add 32", sum: "66.6 + 32", result: "98.6 °F" },
    ]);
    expect(temperatureWorking(100, unit("f"), unit("c")).at(-1)?.result).toBe(
      "37.77778 °C",
    );
  });

  it("ends every other working on the right answer", () => {
    for (const from of TEMPERATURE_UNITS)
      for (const to of TEMPERATURE_UNITS)
        if (from.id !== to.id)
          expect(temperatureWorking(300, from, to).at(-1)?.result).toContain(
            to.symbol,
          );
  });

  it("reads typed units, with a minus sign", () => {
    const { measure } = readMeasure("-40 F", TEMPERATURE_UNITS, unit("c"));
    expect(measure?.unit.id).toBe("f");
    expect(measure?.value).toBeCloseTo(-40, 9);
  });
});

it("gives a clean zero at the freezing point", () => {
  expect(between(32, "f", "c")).toBe(0);
  expect(between(491.67, "r", "c")).toBe(0);
});
