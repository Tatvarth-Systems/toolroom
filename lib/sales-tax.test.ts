import { describe, expect, it } from "vitest";

import { calculateSalesTax, combinedRate } from "./sales-tax";

const VAT = [{ label: "VAT", rate: 20 }];
const QUEBEC = [
  { label: "GST", rate: 5 },
  { label: "QST", rate: 9.975 },
];

describe("calculateSalesTax", () => {
  it("adds tax to a price", () => {
    expect(
      calculateSalesTax({ mode: "add", amount: 250, parts: VAT }),
    ).toMatchObject({ net: 250, tax: 50, total: 300 });
  });

  it("takes tax out of a price, HMRC's way: a sixth of it", () => {
    expect(
      calculateSalesTax({ mode: "remove", amount: 2.4, parts: VAT }),
    ).toMatchObject({ net: 2, tax: 0.4, total: 2.4 });
  });

  it("works back from the tax alone", () => {
    expect(
      calculateSalesTax({ mode: "fromTax", amount: 50, parts: VAT }),
    ).toMatchObject({ net: 250, tax: 50, total: 300 });
    expect(
      calculateSalesTax({
        mode: "fromTax",
        amount: 50,
        parts: [{ label: "VAT", rate: 0 }],
      }),
    ).toBeUndefined();
  });

  it("charges two taxes on the same price, not one on the other", () => {
    const result = calculateSalesTax({
      mode: "add",
      amount: 200,
      parts: QUEBEC,
    })!;
    expect(result.taxes.map((part) => part.amount)).toEqual([10, 19.95]);
    expect(result.total).toBe(229.95);
    expect(combinedRate(QUEBEC)).toBe(14.975);
  });

  it("always adds back to the price given", () => {
    for (let cents = 1; cents < 3000; cents += 7) {
      for (const mode of ["remove", "fromTax"] as const) {
        const amount = cents / 100;
        const result = calculateSalesTax({ mode, amount, parts: QUEBEC })!;
        const sum = result.taxes.reduce((all, part) => all + part.amount, 0);
        expect(sum).toBeCloseTo(result.tax, 6);
        expect(result.net + result.tax).toBeCloseTo(result.total, 6);
        if (mode === "remove") expect(result.total).toBe(amount);
      }
    }
  });

  it("keeps untaxed items out of the tax", () => {
    const GST = [{ label: "GST", rate: 10 }];
    expect(
      calculateSalesTax({
        mode: "remove",
        amount: 86,
        parts: GST,
        untaxed: 20,
      }),
    ).toMatchObject({ net: 60, tax: 6, untaxed: 20, total: 86 });
    expect(
      calculateSalesTax({ mode: "add", amount: 60, parts: GST, untaxed: 20 }),
    ).toMatchObject({ tax: 6, total: 86 });
    expect(
      calculateSalesTax({
        mode: "remove",
        amount: 10,
        parts: GST,
        untaxed: 20,
      }),
    ).toBeUndefined();
  });
});
