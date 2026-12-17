import { describe, expect, it } from "vitest";

import { roundTo } from "@/lib/money";

import { calculateAds, planBudget } from "./logic";

const example = {
  spend: 20_000,
  impressions: 160_000,
  clicks: 2_400,
  orders: 60,
  sales: 72_000,
  margin: 40,
  addGst: false,
};

describe("calculateAds", () => {
  it("works out every measure (the example on the page)", () => {
    const result = calculateAds(example);
    expect(result).toMatchObject({
      cpm: 125,
      ctr: 1.5,
      conversionRate: 2.5,
      averageOrder: 1200,
      breakEvenRoas: 2.5,
      breakEvenCpa: 480,
      profit: 8800,
    });
    expect(roundTo(result.roas!)).toBe(3.6);
    expect(roundTo(result.cpc!)).toBe(8.33);
    expect(roundTo(result.cpa!)).toBe(333.33);
  });

  it("adds GST to the cost when it can't be claimed", () => {
    const result = calculateAds({ ...example, addGst: true });
    expect(result.cost).toBe(23_600);
    expect(result.profit).toBe(5200);
    expect(roundTo(result.roas!)).toBe(3.05);
  });

  it("gives what it can from partial or zero figures", () => {
    expect(calculateAds({ spend: 500, clicks: 100, addGst: false })).toEqual({
      cost: 500,
      cpc: 5,
      cpm: undefined,
      ctr: undefined,
      conversionRate: undefined,
      cpa: undefined,
      roas: undefined,
      averageOrder: undefined,
      breakEvenRoas: undefined,
      breakEvenCpa: undefined,
      profit: undefined,
    });
    const zero = calculateAds({ ...example, clicks: 0, orders: 0, margin: 0 });
    expect(zero.cpc).toBeUndefined();
    expect(zero.ctr).toBe(0);
    expect(zero.breakEvenRoas).toBeUndefined();
  });
});

describe("planBudget", () => {
  it("estimates clicks, orders and sales", () => {
    const plan = planBudget({
      budget: 30_000,
      cpc: 12,
      conversionRate: 2,
      orderValue: 1500,
    });
    expect(plan).toEqual({
      spend: 30_000,
      clicks: 2500,
      orders: 50,
      sales: 75_000,
    });
  });
});
