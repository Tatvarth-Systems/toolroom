import { describe, expect, it } from "vitest";

import { roundTo } from "@/lib/money";

import {
  calculateMargin,
  marginToMarkup,
  markupToMargin,
  type MarginInput,
} from "./logic";

const base: MarginInput = {
  mode: "cost-price",
  gstRate: 0,
  priceIncludesGst: false,
  quantity: 1,
};

describe("calculateMargin", () => {
  it("finds margin and markup from cost and price", () => {
    expect(
      calculateMargin({ ...base, cost: 350, price: 500, quantity: 40 }),
    ).toMatchObject({
      profit: 150,
      margin: 30,
      totalProfit: 6000,
      totalSales: 20000,
    });
    expect(
      roundTo(calculateMargin({ ...base, cost: 350, price: 500 })!.markup!),
    ).toBe(42.86);
  });

  it("takes GST out of an inclusive price first (the worked example on the page)", () => {
    const result = calculateMargin({
      ...base,
      cost: 350,
      price: 590,
      gstRate: 18,
      priceIncludesGst: true,
    })!;
    expect(roundTo(result.netPrice)).toBe(500);
    expect(roundTo(result.gst)).toBe(90);
    expect(roundTo(result.margin!)).toBe(30);
    // Forgetting the GST makes the same sale look far better than it is.
    expect(roundTo(((590 - 350) / 590) * 100)).toBe(40.68);
  });

  it("finds the price from a target margin or markup", () => {
    const byMargin = calculateMargin({
      ...base,
      mode: "cost-margin",
      cost: 350,
      margin: 30,
      gstRate: 18,
    })!;
    expect(roundTo(byMargin.netPrice)).toBe(500);
    expect(roundTo(byMargin.grossPrice)).toBe(590);

    const byMarkup = calculateMargin({
      ...base,
      mode: "cost-markup",
      cost: 350,
      markup: 30,
    })!;
    expect(roundTo(byMarkup.netPrice)).toBe(455);
    expect(roundTo(byMarkup.margin!)).toBe(23.08);
  });

  it("finds the most you can pay for stock at a fixed price and margin", () => {
    expect(
      calculateMargin({
        ...base,
        mode: "price-margin",
        price: 500,
        margin: 30,
      })!.cost,
    ).toBeCloseTo(350);
  });

  it("reports a loss as a negative margin", () => {
    const result = calculateMargin({ ...base, cost: 500, price: 400 })!;
    expect(result.profit).toBe(-100);
    expect(result.margin).toBe(-25);
  });

  it("leaves percentages out when they would divide by zero", () => {
    expect(
      calculateMargin({ ...base, cost: 10, price: 0 })!.margin,
    ).toBeUndefined();
    expect(
      calculateMargin({ ...base, cost: 0, price: 10 })!.markup,
    ).toBeUndefined();
  });

  it("waits for missing figures and refuses a 100% margin", () => {
    expect(calculateMargin({ ...base, cost: 10 })).toBeUndefined();
    expect(
      calculateMargin({ ...base, mode: "cost-margin", cost: 10, margin: 100 }),
    ).toBeUndefined();
  });
});

describe("margin and markup conversion (the table on the page)", () => {
  it.each([
    [10, 11.11],
    [15, 17.65],
    [20, 25],
    [25, 33.33],
    [30, 42.86],
    [40, 66.67],
    [50, 100],
  ])("a %i%% margin is a %d%% markup", (margin, markup) => {
    expect(roundTo(marginToMarkup(margin))).toBe(markup);
    expect(markupToMargin(marginToMarkup(margin))).toBeCloseTo(margin);
  });
});
