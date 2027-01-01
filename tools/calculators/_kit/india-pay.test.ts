import { describe, expect, it } from "vitest";

import { fifteenDays } from "./gratuity";
import { roundToTen, slabsFor, taxOn } from "./income-tax";
import { pfMonth } from "./provident-fund";

describe("taxOn, new regime", () => {
  it.each([
    [400_000, 0],
    [1_200_000, 0],
    // Relief above ₹12 lakh: tax equals the extra income, plus 4% cess.
    [1_210_000, 10_400],
    [1_225_000, 26_000],
    // The relief has run out by here, so the full slab tax is due.
    [1_300_000, 78_000],
    [1_600_000, 124_800],
    [2_000_000, 208_000],
    [2_400_000, 312_000],
    [5_000_000, 1_123_200],
  ])("taxes %d with %d", (income, tax) => {
    expect(taxOn(income, "new").total).toBe(tax);
  });

  it("caps the surcharge just above ₹50 lakh", () => {
    // Tax at 50 lakh is 10,80,000. One thousand more income adds one thousand, plus cess.
    expect(taxOn(5_001_000, "new").total).toBe(roundToTen(1_081_000 * 1.04));
    expect(taxOn(6_000_000, "new").surcharge).toBe(138_000);
  });

  it("never lets more income leave less money", () => {
    for (const regime of ["new", "old"] as const)
      for (const edge of [1_200_000, 5_000_000, 10_000_000, 20_000_000]) {
        const kept = [0, 5_000, 50_000, 500_000].map((extra) => {
          const { income, slabTax, rebate, surcharge } = taxOn(
            edge + extra,
            regime,
          );
          return income - slabTax + rebate - surcharge;
        });
        expect(kept).toEqual([...kept].sort((a, b) => a - b));
      }
  });

  it("stops the surcharge at 25%, while the old regime goes to 37%", () => {
    const high = taxOn(100_000_000, "new");
    expect(high.surcharge / high.slabTax).toBeCloseTo(0.25);
    const old = taxOn(100_000_000, "old");
    expect(old.surcharge / old.slabTax).toBeCloseTo(0.37);
  });
});

describe("taxOn, old regime", () => {
  it.each([
    [500_000, "below-60", 0],
    [500_010, "below-60", 13_000],
    [1_000_000, "below-60", 117_000],
    [1_000_000, "60-to-79", 114_400],
    [1_000_000, "80-plus", 104_000],
  ] as const)("taxes %d for %s with %d", (income, age, tax) => {
    expect(taxOn(income, "old", age).total).toBe(tax);
  });

  it("has no 5% slab from the age of 80", () => {
    expect(slabsFor("old", "80-plus").map(({ rate }) => rate)).toEqual([
      0, 20, 30,
    ]);
  });
});

describe("roundToTen", () => {
  it("drops paise first, then rounds at five", () => {
    expect([4.99, 5, 14.99, 15].map(roundToTen)).toEqual([0, 10, 10, 20]);
    // Paise are dropped, never rounded up to the next rupee.
    expect(roundToTen(774.996)).toBe(770);
  });
});

describe("pfMonth", () => {
  it.each([
    // EPFO's own table of October 2026 figures.
    [10_000, 1_200, 833, 367],
    [15_000, 1_800, 1_250, 550],
    [20_000, 2_400, 1_666, 734],
    [25_000, 3_000, 2_083, 917],
  ])("splits pay of %d", (basic, employee, pension, employer) => {
    expect(
      pfMonth(basic, { base: "ceiling", pensionMember: true }),
    ).toMatchObject({ employee, pension, employer });
  });

  it("puts everything in the fund when there is no pension", () => {
    expect(
      pfMonth(35_000, { base: "ceiling", pensionMember: false }),
    ).toMatchObject({ employee: 3_000, pension: 0, employer: 3_000 });
  });

  it("keeps the pension share at the ceiling on full pay", () => {
    expect(
      pfMonth(60_000, {
        base: "full",
        pensionMember: true,
        voluntaryPercent: 5,
      }),
    ).toEqual({
      wages: 60_000,
      employee: 7_200,
      voluntary: 3_000,
      pension: 2_083,
      employer: 5_117,
    });
  });
});

describe("fifteenDays", () => {
  it("uses a month of 26 days", () => {
    expect(fifteenDays(26_000)).toBe(15_000);
  });
});
