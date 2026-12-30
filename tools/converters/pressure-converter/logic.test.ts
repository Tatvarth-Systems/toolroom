import { describe, expect, it } from "vitest";

import { convert, readMeasure, unitById } from "../_kit/units";
import { PRESSURE_UNITS } from "./logic";

/** Converts between two unit ids. */
const between = (value: number, from: string, to: string): number =>
  convert(value, unitById(PRESSURE_UNITS, from), unitById(PRESSURE_UNITS, to));

describe("pressure-converter", () => {
  // Published figures, and every worked example used in the article.
  it.each([
    [1, "psi", "pa", 6894.757],
    [32, "psi", "bar", 2.20632],
    [32, "psi", "kgf", 2.24982],
    [1, "bar", "psi", 14.5038],
    [1, "kgf", "psi", 14.2233],
    [1, "mpa", "psi", 145.038],
    [1, "atm", "mmhg", 760],
    [1, "atm", "inhg", 29.9213],
    [1, "atm", "psi", 14.6959],
    [120, "mmhg", "kpa", 15.9987],
    [80, "mmhg", "kpa", 10.6658],
  ] as const)("%d %s to %s", (value, from, to, expected) => {
    const result = between(value, from, to);
    expect(Math.abs(result / expected - 1)).toBeLessThan(1e-4);
    expect(between(result, to, from) / value).toBeCloseTo(1, 9);
  });

  it("has unique unit ids and symbols", () => {
    expect(new Set(PRESSURE_UNITS.map((u) => u.id)).size).toBe(
      PRESSURE_UNITS.length,
    );
    expect(new Set(PRESSURE_UNITS.map((u) => u.symbol)).size).toBe(
      PRESSURE_UNITS.length,
    );
  });
});

describe("typed pressures", () => {
  it.each([
    ["1013 mbar", "hpa"],
    ["2.2 kg/cm2", "kgf"],
    ["760 torr", "mmhg"],
    ["-5 psi", "psi"],
  ])("reads %s", (text, id) =>
    expect(
      readMeasure(text, PRESSURE_UNITS, PRESSURE_UNITS[0]).measure?.unit.id,
    ).toBe(id),
  );

  it("never reads millipascals as megapascals", () => {
    expect(
      readMeasure("5 mPa", PRESSURE_UNITS, PRESSURE_UNITS[0]).error,
    ).toBeTruthy();
  });
});

it.each([
  ["30 inH2O", "inh2o"],
  ["120 mm Hg", "mmhg"],
])("reads the unit in %s", (text, id) =>
  expect(
    readMeasure(text, PRESSURE_UNITS, PRESSURE_UNITS[0]).measure?.unit.id,
  ).toBe(id),
);
