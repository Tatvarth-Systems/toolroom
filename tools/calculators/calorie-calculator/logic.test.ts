import { describe, expect, it } from "vitest";

import { ACTIVITIES, caloriesFor, restingCalories } from "./logic";

describe("calories", () => {
  const resting = restingCalories("female", 30, 160, 60);

  it("matches the woman in the article", () => {
    expect(resting).toBe(1289);
    expect(
      ACTIVITIES.map(
        ({ value }) => Math.round((resting * Number(value)) / 10) * 10,
      ),
    ).toEqual([1550, 1770, 2000, 2220, 2450]);
  });

  it("differs by 166 between the sexes", () => {
    expect(restingCalories("male", 30, 160, 60) - resting).toBe(166);
  });

  it("turns weekly change into daily calories", () => {
    expect(caloriesFor(2000, -0.25)).toBeCloseTo(1725, 8);
    expect(caloriesFor(2000, -0.5)).toBeCloseTo(1450, 8);
    expect(caloriesFor(2000, 0.5)).toBeCloseTo(2550, 8);
    expect(caloriesFor(2000, 0)).toBe(2000);
  });
});
