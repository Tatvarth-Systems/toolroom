import { describe, expect, it } from "vitest";

import { calculateDiscount, type DiscountInput } from "./logic";

const base: DiscountInput = {
  price: 1000,
  cost: 600,
  gstRate: 0,
  offer: { kind: "percent", percent: 10 },
  units: 120,
};

describe("calculateDiscount", () => {
  it("finds the extra sales a discount needs (the example on the page)", () => {
    const result = calculateDiscount(base)!;
    expect(result).toMatchObject({
      offerPrice: 900,
      profitBefore: 400,
      profitAfter: 300,
      marginBefore: 40,
      unitsNeeded: 160,
    });
    expect(result.extraPercent).toBeCloseTo(33.33, 2);
  });

  it("matches the table on the page", () => {
    /** Extra sales for a price of 100, as whole percent. */
    const extra = (margin: number, percent: number) => {
      const result = calculateDiscount({
        ...base,
        price: 100,
        cost: 100 - margin,
        offer: { kind: "percent", percent },
      })?.extraPercent;
      return result === undefined ? undefined : Math.round(result);
    };
    expect([5, 10, 15, 20].map((d) => extra(20, d))).toEqual([
      33,
      100,
      300,
      undefined,
    ]);
    expect([5, 10, 15, 20].map((d) => extra(30, d))).toEqual([
      20, 50, 100, 200,
    ]);
    expect([5, 10, 15, 20].map((d) => extra(40, d))).toEqual([14, 33, 60, 100]);
    expect([5, 10, 15, 20].map((d) => extra(50, d))).toEqual([11, 25, 43, 67]);
  });

  it("reads free-unit offers as a discount", () => {
    /** Discount of a buy-some-get-some offer. */
    const off = (buy: number, free: number) =>
      calculateDiscount({ ...base, offer: { kind: "free", buy, free } })!
        .discount;
    expect(off(1, 1)).toBe(50);
    expect(off(2, 1)).toBeCloseTo(33.33, 2);
    expect(off(3, 1)).toBe(25);
  });

  it("takes GST out of the price but not the cost", () => {
    const result = calculateDiscount({ ...base, price: 1180, gstRate: 18 })!;
    expect(result.netBefore).toBeCloseTo(1000, 6);
    expect(result.profitAfter).toBeCloseTo(300, 6);
  });

  it("says so when no volume can make up for the offer", () => {
    const offer = { kind: "amount", amount: 400 } as const;
    expect(calculateDiscount({ ...base, offer })).toMatchObject({
      extraPercent: undefined,
      unitsNeeded: undefined,
    });
    expect(calculateDiscount({ ...base, cost: 1000 })).toBeUndefined();
  });

  it("needs nothing extra for no discount", () => {
    const offer = { kind: "percent", percent: 0 } as const;
    expect(calculateDiscount({ ...base, offer })).toMatchObject({
      extraPercent: 0,
      unitsNeeded: 120,
    });
  });
});
