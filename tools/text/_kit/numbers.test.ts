import { describe, expect, it } from "vitest";

import { findNumbers } from "./numbers";

/** Lists values and written forms. */
const find = (...args: Parameters<typeof findNumbers>) =>
  findNumbers(...args).map(({ value, text }) => [value, text]);

describe("findNumbers", () => {
  it("reads decimals without a zero, and a space after the currency", () => {
    expect(find(".5 kg, -.5, $.99, -₹ 500 and −$ 5")).toEqual([
      [0.5, ".5"],
      [-0.5, "-.5"],
      [0.99, "$.99"],
      [-500, "-₹ 500"],
      [-5, "−$ 5"],
    ]);
    expect(find("- ₹500, v.2")).toEqual([
      [500, "₹500"],
      [2, "2"],
    ]);
  });

  it("reads lists and dates as separate numbers", () => {
    const values = (...args: Parameters<typeof findNumbers>) =>
      findNumbers(...args).map(({ value }) => value);
    expect(values("10,20,30")).toEqual([10, 20, 30]);
    expect(values("1,2500")).toEqual([1, 2500]);
    expect(values("1,25,000,2,50,000")).toEqual([125000, 250000]);
    expect(values("31.12.2026", "comma")).toEqual([31, 12, 2026]);
  });

  it("knows currencies written as letters", () => {
    expect(find("Rs1,200, INR500, USD 1,200.50 and A4", "dot", true)).toEqual([
      [1200, "Rs1,200"],
      [500, "INR500"],
      [1200.5, "USD 1,200.50"],
    ]);
  });

  it("reads Indian and international grouping, decimals, currency and percent", () => {
    expect(find("Rent ₹1,25,000, fee $1,234.50 and 12.5% off")).toEqual([
      [125000, "₹1,25,000"],
      [1234.5, "$1,234.50"],
      [12.5, "12.5%"],
    ]);
  });

  it("reads minus signs only when they stand alone", () => {
    expect(find("-5 °C, −3, SKU-42 and 2024-01")).toEqual([
      [-5, "-5"],
      [-3, "−3"],
      [42, "42"],
      [2024, "2024"],
      [1, "01"],
    ]);
  });

  it("reads a minus sign before or after a currency sign", () => {
    expect(find("-₹50 and ₹-20 and −$5")).toEqual([
      [-50, "-₹50"],
      [-20, "₹-20"],
      [-5, "−$5"],
    ]);
  });

  it("reads European style", () => {
    expect(find("Preis 1.234,56 € und 3,5", "comma")).toEqual([
      [1234.56, "1.234,56"],
      [3.5, "3,5"],
    ]);
  });

  it("can skip numbers joined to letters", () => {
    expect(find("A4 paper, COVID19 and 5kg", "dot", true)).toEqual([[5, "5"]]);
  });
});
