import { describe, expect, it } from "vitest";

import { convert, readMeasure, unitById } from "../_kit/units";
import {
  cookingExtras,
  cookingUnits,
  INGREDIENTS,
  withCupsAndSpoons,
  type CupSize,
} from "./logic";

/** Returns the grams in some cups of an ingredient. */
const cupsToGrams = (
  id: string,
  cups: number,
  cupSize: CupSize = "us",
): number => {
  const units = cookingUnits(
    INGREDIENTS.find((item) => item.id === id)?.gramsPerCup ?? 0,
    cupSize,
  );
  return convert(cups, unitById(units, "cup"), unitById(units, "g"));
};

describe("cookingUnits", () => {
  it.each([
    ["plain-flour", 120],
    ["sugar", 198],
    ["brown-sugar", 213],
    ["icing-sugar", 113],
    ["honey", 336],
    ["water", 237],
    ["oil", 218],
  ])("weighs a US cup of %s", (id, grams) =>
    expect(Math.round(cupsToGrams(id, 1))).toBe(grams),
  );

  it("holds more in a metric cup", () => {
    expect(cupsToGrams("plain-flour", 1, "metric")).toBeCloseTo(126.8, 1);
    expect(cupsToGrams("water", 1, "metric")).toBeCloseTo(250, 9);
    expect(cupsToGrams("butter", 0.5)).toBeCloseTo(113, 9);
  });

  it("reads recipe amounts", () => {
    const units = cookingUnits(120, "us");
    expect(
      readMeasure("1 1/2 cups", units, units[0]).measure?.value,
    ).toBeCloseTo(1.5, 12);
    expect(readMeasure("200 gms", units, units[0]).measure?.unit.id).toBe("g");
  });
});

describe("withCupsAndSpoons", () => {
  it.each([
    [236.5882365, "us", "1 cup"],
    [250, "metric", "1 cup"],
    [354.88, "us", "1 1/2 cup"],
    [15, "metric", "1 tbsp"],
    [7.5, "metric", "1 1/2 tsp"],
    [280, "metric", "1 cup + 2 tbsp"],
    [0.1, "us", "a pinch"],
    [1.25, "metric", "1/4 tsp"],
    [0.62, "us", "1/8 tsp"],
  ] as const)("writes %d ml (%s) as %s", (ml, cupSize, text) =>
    expect(withCupsAndSpoons(ml, cupSize)).toBe(text),
  );

  it("adds back up to the amount, within a quarter teaspoon", () => {
    const size: Record<string, number> = { cup: 250, tbsp: 15, tsp: 5 };
    for (let ml = 2; ml < 900; ml += 7) {
      const total = withCupsAndSpoons(ml, "metric")
        .split(" + ")
        .reduce((sum, part) => {
          const words = part.split(" ");
          const unit = words.pop() ?? "";
          const amount = words.reduce((add, word) => {
            const [top, bottom = 1] = word.split("/").map(Number);
            return add + top / bottom;
          }, 0);
          return sum + amount * size[unit];
        }, 0);
      expect(Math.abs(total - ml)).toBeLessThanOrEqual(1.3);
    }
  });

  it("shows nothing for zero", () =>
    expect(cookingExtras(0, 120, "us")).toEqual([]));
});
