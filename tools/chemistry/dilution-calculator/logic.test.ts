import { describe, expect, it } from "vitest";

import { isComparable, planSeries, stockVolume } from "./logic";

describe("stockVolume", () => {
  it("follows C1V1 = C2V2", () => {
    // 100 mL of 50 mM from a 1 M stock takes 5 mL.
    expect(stockVolume(1, 0.05, 100)).toBeCloseTo(5, 9);
    expect(stockVolume(10, 1, 500)).toBe(50);
    expect(stockVolume(1, 1, 100)).toBe(100);
  });

  it("can't make a solution stronger", () => {
    expect(stockVolume(1, 2, 100)).toBeUndefined();
  });
});

describe("isComparable", () => {
  it("keeps molar and mass strengths apart", () => {
    expect(isComparable("M", "nM")).toBe(true);
    expect(isComparable("mg/L", "ug/mL")).toBe(true);
    expect(isComparable("M", "percent")).toBe(false);
  });
});

describe("planSeries", () => {
  it("plans a tenfold series", () => {
    const { transfer, diluent, tubes } = planSeries(1000, 10, 4, 9);
    expect(transfer).toBeCloseTo(1, 9);
    expect(diluent).toBe(9);
    expect(tubes.map(({ strength }) => strength)).toEqual([100, 10, 1, 0.1]);
    expect(tubes[3].factor).toBe(10_000);
  });

  it("plans a twofold series with equal volumes", () => {
    expect(planSeries(8, 2, 3, 0.1).transfer).toBeCloseTo(0.1, 12);
  });
});
