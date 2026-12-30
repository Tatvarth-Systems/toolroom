import { describe, expect, it } from "vitest";

import { convert, readMeasure, unitById } from "../_kit/units";
import { VOLUME_UNITS } from "./logic";

/** Converts between two unit ids. */
const between = (value: number, from: string, to: string): number =>
  convert(value, unitById(VOLUME_UNITS, from), unitById(VOLUME_UNITS, to));

describe("volume-converter", () => {
  // Published figures, and every worked example used in the article.
  it.each([
    [1, "us-gal", "l", 3.785412],
    [1, "uk-gal", "l", 4.54609],
    [1, "us-pt", "ml", 473.176],
    [1, "uk-pt", "ml", 568.261],
    [12, "us-floz", "ml", 354.882],
    [1, "uk-floz", "ml", 28.4131],
    [1, "cup", "ml", 236.588],
    [60, "ft3", "l", 1699.01],
    [1, "m3", "l", 1000],
    [16, "tbsp", "cup", 1],
    [3, "tsp", "tbsp", 1],
    [231, "in3", "us-gal", 1],
    [42, "us-gal", "bbl", 1],
  ] as const)("%d %s to %s", (value, from, to, expected) => {
    const result = between(value, from, to);
    expect(Math.abs(result - expected)).toBeLessThanOrEqual(
      Math.abs(expected) * 1e-4 + 1e-9,
    );
    expect(between(result, to, from)).toBeCloseTo(value, 8);
  });

  it("has unique unit ids and symbols", () => {
    expect(new Set(VOLUME_UNITS.map((u) => u.id)).size).toBe(
      VOLUME_UNITS.length,
    );
    expect(new Set(VOLUME_UNITS.map((u) => u.symbol)).size).toBe(
      VOLUME_UNITS.length,
    );
  });
});

describe("typed volumes", () => {
  const litre = unitById(VOLUME_UNITS, "l");

  it("reads cc, cubic feet and mixed fractions", () => {
    expect(readMeasure("5 cc", VOLUME_UNITS, litre).measure?.unit.id).toBe(
      "ml",
    );
    expect(readMeasure("60 ft3", VOLUME_UNITS, litre).measure?.unit.id).toBe(
      "ft3",
    );
    expect(
      readMeasure("1 1/2 cups", VOLUME_UNITS, litre).measure?.value,
    ).toBeCloseTo(1.5, 12);
  });

  it("asks which gallon is meant", () => {
    expect(readMeasure("5 gallons", VOLUME_UNITS, litre).error).toBeTruthy();
  });
});

it.each([["750 mL", "ml"]])("reads the unit in %s", (text, id) =>
  expect(
    readMeasure(text, VOLUME_UNITS, VOLUME_UNITS[0]).measure?.unit.id,
  ).toBe(id),
);
