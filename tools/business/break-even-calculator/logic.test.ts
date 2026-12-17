import { describe, expect, it } from "vitest";

import { roundTo } from "@/lib/money";

import {
  axisTicks,
  calculateBreakEven,
  niceCeil,
  profitAt,
  type BreakEvenInput,
} from "./logic";

// The café from the worked example on the page.
const cafe: BreakEvenInput = {
  fixedCosts: 90000,
  price: 120,
  variableCost: 45,
  targetProfit: 30000,
  workingDays: 26,
};

describe("calculateBreakEven", () => {
  it("matches the worked example on the page", () => {
    expect(calculateBreakEven(cafe)).toEqual({
      contribution: 75,
      contributionMargin: 62.5,
      units: 1200,
      revenue: 144000,
      unitsPerDay: 47,
      targetUnits: 1600,
      targetRevenue: 192000,
    });
  });

  it("matches the price-rise and rent-rise figures on the page", () => {
    expect(calculateBreakEven({ ...cafe, price: 130 })!.units).toBe(1059);
    expect(calculateBreakEven({ ...cafe, variableCost: 35 })!.units).toBe(1059);
    expect(calculateBreakEven({ ...cafe, fixedCosts: 80000 })!.units).toBe(
      1067,
    );
    expect(calculateBreakEven({ ...cafe, price: 108 })!.units).toBe(1429);
  });

  it("rounds up, since part of a sale doesn't cover the costs", () => {
    const result = calculateBreakEven({
      ...cafe,
      fixedCosts: 100,
      price: 10,
      variableCost: 7,
    })!;
    expect(result.units).toBe(34);
  });

  it("isn't fooled by binary floats", () => {
    const result = calculateBreakEven({
      ...cafe,
      fixedCosts: 30,
      price: 0.4,
      variableCost: 0.1,
    })!;
    expect(result.units).toBe(100);
    expect(roundTo(result.contribution)).toBe(0.3);
  });

  it("never breaks even when a sale leaves nothing", () => {
    expect(calculateBreakEven({ ...cafe, variableCost: 120 })).toBeUndefined();
    expect(calculateBreakEven({ ...cafe, variableCost: 150 })).toBeUndefined();
  });

  it("needs no sales when there are no fixed costs", () => {
    expect(
      calculateBreakEven({ ...cafe, fixedCosts: 0, targetProfit: 0 })!.units,
    ).toBe(0);
  });
});

describe("profitAt", () => {
  it("is a loss below, zero at and a profit above break-even", () => {
    expect(profitAt(0, cafe).profit).toBe(-90000);
    expect(profitAt(1200, cafe).profit).toBe(0);
    expect(profitAt(1600, cafe).profit).toBe(30000);
  });
});

describe("axisTicks", () => {
  it.each([
    [100, [0, 25, 50, 75, 100]],
    [2000, [0, 500, 1000, 1500, 2000]],
    [250000, [0, 50000, 100000, 150000, 200000, 250000]],
    [500, [0, 100, 200, 300, 400, 500]],
  ])("splits %d into round steps", (max, ticks) => {
    expect(axisTicks(max)).toEqual(ticks);
  });
});

describe("niceCeil", () => {
  it.each([
    [0, 1],
    [1, 1],
    [130, 200],
    [230, 250],
    [2400, 2500],
    [51000, 100000],
    [0.3, 0.5],
  ])("rounds %d up to %d", (value, expected) => {
    expect(niceCeil(value)).toBeCloseTo(expected);
  });
});
