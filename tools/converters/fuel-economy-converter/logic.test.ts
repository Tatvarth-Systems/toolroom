import { describe, expect, it } from "vitest";

import { convert, unitById } from "../_kit/units";
import { checkFuel, FUEL_UNITS, readFuel } from "./logic";

/** Converts between two unit ids. */
const between = (value: number, from: string, to: string): number =>
  convert(value, unitById(FUEL_UNITS, from), unitById(FUEL_UNITS, to));

describe("fuel-economy-converter", () => {
  // Published figures, and every worked example used in the article.
  it.each([
    [20, "kmpl", "l100", 5],
    [1, "us-mpg", "l100", 235.215],
    [1, "uk-mpg", "l100", 282.481],
    [40, "uk-mpg", "us-mpg", 33.307],
    [30, "us-mpg", "kmpl", 12.7543],
    [20, "kmpl", "us-mpg", 47.043],
    [1, "us-mpg", "kmpl", 0.4251437],
    [1, "uk-mpg", "kmpl", 0.354006],
  ] as const)("%d %s to %s", (value, from, to, expected) => {
    const result = between(value, from, to);
    expect(Math.abs(result / expected - 1)).toBeLessThan(1e-4);
    expect(between(result, to, from) / value).toBeCloseTo(1, 9);
  });

  it("has unique unit ids and symbols", () => {
    expect(new Set(FUEL_UNITS.map((u) => u.id)).size).toBe(FUEL_UNITS.length);
    expect(new Set(FUEL_UNITS.map((u) => u.symbol)).size).toBe(
      FUEL_UNITS.length,
    );
  });
});

describe("reading and checking", () => {
  const kmpl = unitById(FUEL_UNITS, "kmpl");

  it.each(["5.5 L/100 km", "5.5 l/100km", "5.5L / 100 kms"])(
    "reads %s",
    (text) => {
      const { measure } = readFuel(text, FUEL_UNITS, kmpl);
      expect(measure?.unit.id).toBe("l100");
      expect(measure?.value).toBeCloseTo(5.5, 10);
    },
  );

  it("reads other units and leaves bare mpg to the visitor", () => {
    expect(readFuel("18 kmpl", FUEL_UNITS, kmpl).measure?.value).toBe(18);
    expect(readFuel("40 UK mpg", FUEL_UNITS, kmpl).measure?.unit.id).toBe(
      "uk-mpg",
    );
    expect(readFuel("40 mpg", FUEL_UNITS, kmpl).error).toBeTruthy();
  });

  it("rejects zero either way up", () => {
    expect(checkFuel(0)).toBeTruthy();
    expect(checkFuel(Infinity)).toBeTruthy();
    expect(checkFuel(20)).toBeUndefined();
  });

  it("backs the fuel saving example", () => {
    expect(12000 / 10 - 12000 / 12).toBeCloseTo(200, 9);
    expect(12000 / 20 - 12000 / 22).toBeCloseTo(54.5, 1);
  });
});
