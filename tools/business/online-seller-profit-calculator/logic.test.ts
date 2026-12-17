import { describe, expect, it } from "vitest";

import { roundTo } from "@/lib/money";

import { calculateSeller, type SellerInput } from "./logic";

const example: SellerInput = {
  price: 1050,
  gstRate: 5,
  productCost: 450,
  packing: 20,
  percentFees: 17,
  fixedFee: 25,
  shipping: 70,
  ads: 60,
  returnRate: 15,
  returnShipping: 90,
  damaged: 20,
  claimsGst: true,
};

describe("calculateSeller", () => {
  it("averages profit over every order sent (the example on the page)", () => {
    const { net, perOrder, margin } = calculateSeller(example);
    expect(roundTo(net)).toBe(1000);
    expect(roundTo(perOrder.sales)).toBe(850);
    expect(roundTo(perOrder.product)).toBe(382.5);
    expect(roundTo(perOrder.fees)).toBe(176.73);
    expect(roundTo(perOrder.returns)).toBe(27);
    expect(roundTo(perOrder.profit)).toBe(113.78);
    expect(roundTo(margin!)).toBe(13.39);
  });

  it("shows what returns cost", () => {
    const { perOrder } = calculateSeller({ ...example, returnRate: 0 });
    expect(roundTo(perOrder.profit)).toBe(196.5);
  });

  it("works out the payout for a delivered order", () => {
    const { payout } = calculateSeller(example);
    expect(roundTo(payout.fees)).toBe(273.5);
    expect(roundTo(payout.feeGst)).toBe(49.23);
    expect(roundTo(payout.tcs)).toBe(5);
    expect(roundTo(payout.tds)).toBe(1);
    expect(roundTo(payout.paid)).toBe(721.27);
  });

  it("makes no profit and no loss at the break-even price", () => {
    for (const claimsGst of [true, false]) {
      const input = { ...example, claimsGst };
      const price = calculateSeller(input).breakEvenPrice!;
      expect(calculateSeller({ ...input, price }).perOrder.profit).toBeCloseTo(
        0,
        6,
      );
    }
  });

  it("counts GST on fees only when it can't be claimed", () => {
    const { perOrder } = calculateSeller({ ...example, claimsGst: false });
    expect(roundTo(perOrder.fees)).toBe(roundTo(176.725 * 1.18));
    expect(perOrder.profit).toBeLessThan(113);
  });

  it("copes with every order coming back, and fees no price can cover", () => {
    const all = calculateSeller({ ...example, returnRate: 100 });
    expect(all.margin).toBeUndefined();
    expect(all.breakEvenPrice).toBeUndefined();
    expect(all.perOrder.profit).toBeLessThan(0);
    expect(
      calculateSeller({ ...example, percentFees: 96 }).breakEvenPrice,
    ).toBeUndefined();
  });

  it("collects no TCS on goods without GST", () => {
    expect(calculateSeller({ ...example, gstRate: 0 }).payout.tcs).toBe(0);
  });
});
