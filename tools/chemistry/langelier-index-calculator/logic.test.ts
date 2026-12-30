import { describe, expect, it } from "vitest";

import { readLangelier, readRyznar, readScaling } from "./logic";

describe("Langelier index", () => {
  it("matches the sample calculation of a Newfoundland water plant", () => {
    const water = readScaling({
      ph: 8,
      temperature: 18,
      solids: 64,
      calcium: 42,
      alkalinity: 47,
    });
    expect(water.a).toBeCloseTo(0.08, 2);
    expect(Math.abs(water.b - 2.22)).toBeLessThan(0.011);
    expect(water.c).toBeCloseTo(1.22, 2);
    expect(water.d).toBeCloseTo(1.67, 2);
    expect(Math.abs(water.saturation - 8.71)).toBeLessThan(0.011);
    expect(Math.abs(water.langelier + 0.71)).toBeLessThan(0.011);
  });

  it("matches a published example at 25 and 82°C", () => {
    const water = { ph: 7.5, solids: 320, calcium: 150, alkalinity: 34 };
    const cold = readScaling({ ...water, temperature: 25 });
    const hot = readScaling({ ...water, temperature: 82 });
    expect(cold.a).toBeCloseTo(0.15, 2);
    expect(cold.b).toBeCloseTo(2.09, 2);
    expect(hot.b).toBeCloseTo(1.09, 2);
    expect(cold.c).toBeCloseTo(1.78, 2);
    expect(cold.d).toBeCloseTo(1.53, 2);
    expect(cold.langelier).toBeCloseTo(-0.73, 1);
    expect(hot.langelier).toBeCloseTo(0.27, 1);
  });

  it("rises with heat, and Ryznar falls", () => {
    const water = { ph: 7.6, solids: 400, calcium: 180, alkalinity: 190 };
    const cold = readScaling({ ...water, temperature: 15 });
    const hot = readScaling({ ...water, temperature: 60 });
    expect(hot.langelier).toBeGreaterThan(cold.langelier);
    expect(hot.ryznar).toBeLessThan(cold.ryznar);
    expect(cold.ryznar).toBeCloseTo(cold.saturation * 2 - 7.6, 9);
  });

  it("puts a meaning to both", () => {
    expect([-0.6, -0.5, 0.5, 0.6].map(readLangelier)).toEqual([
      "dissolves",
      "balanced",
      "balanced",
      "scales",
    ]);
    expect([5.9, 6, 7, 7.1].map(readRyznar)).toEqual([
      "scales",
      "balanced",
      "balanced",
      "dissolves",
    ]);
  });
});
