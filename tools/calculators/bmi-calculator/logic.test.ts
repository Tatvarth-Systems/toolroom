import { describe, expect, it } from "vitest";

import { bandFor, bandText, bodyMassIndex, healthyWeights } from "./logic";

describe("body mass index", () => {
  it("matches the example, which the two scales read differently", () => {
    const bmi = bodyMassIndex(170, 68);
    expect(bmi).toBe(23.5);
    expect(bandFor(bmi, "asian")).toBe("Overweight");
    expect(bandFor(bmi, "who")).toBe("Healthy weight");
  });

  it.each([
    [18.4, "Underweight", "Underweight"],
    [18.5, "Healthy weight", "Healthy weight"],
    [22.9, "Healthy weight", "Healthy weight"],
    [23, "Overweight", "Healthy weight"],
    [24.9, "Overweight", "Healthy weight"],
    [25, "Obesity", "Overweight"],
    [30, "Obesity", "Obesity"],
  ])("puts %d in the right bands", (bmi, asian, who) => {
    expect(bandFor(bmi, "asian")).toBe(asian);
    expect(bandFor(bmi, "who")).toBe(who);
  });

  it("writes the bands as the article does", () => {
    expect([0, 1, 2, 3].map((index) => bandText("asian", index))).toEqual([
      "Below 18.5",
      "18.5 to 22.9",
      "23 to 24.9",
      "25 or more",
    ]);
    expect([0, 1, 2, 3].map((index) => bandText("who", index))).toEqual([
      "Below 18.5",
      "18.5 to 24.9",
      "25 to 29.9",
      "30 or more",
    ]);
  });

  it.each([
    [150, 41.6, 51.5],
    [160, 47.4, 58.6],
    [170, 53.5, 66.2],
    [180, 59.9, 74.2],
  ])("finds healthy weights at %d cm", (cm, low, high) => {
    const range = healthyWeights(cm, "asian");
    expect(range.low).toBeCloseTo(low, 1);
    expect(range.high).toBeCloseTo(high, 1);
  });

  it("covers 5 ft 7 in on both scales", () => {
    expect(healthyWeights(170.18, "asian").high).toBeCloseTo(66.3, 1);
    expect(healthyWeights(170.18, "who").high).toBeCloseTo(72.1, 1);
  });
});
