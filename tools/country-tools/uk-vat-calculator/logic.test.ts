import { describe, expect, it } from "vitest";

import { calculateSalesTax } from "@/lib/sales-tax";

import { vatFraction } from "./logic";

const parts = [{ label: "VAT", rate: 20 }];

describe("vatFraction", () => {
  it("gives HMRC's fractions", () => {
    expect(vatFraction(20)).toBe("1/6");
    expect(vatFraction(5)).toBe("1/21");
  });
});

describe("the examples on the page", () => {
  it("adds and removes VAT", () => {
    expect(
      calculateSalesTax({ mode: "add", amount: 450, parts }),
    ).toMatchObject({ tax: 90, total: 540 });
    expect(
      calculateSalesTax({ mode: "remove", amount: 540, parts }),
    ).toMatchObject({ net: 450, tax: 90 });
    expect(
      calculateSalesTax({ mode: "fromTax", amount: 90, parts }),
    ).toMatchObject({ net: 450, total: 540 });
  });

  it("shows why taking 20% off goes wrong", () => {
    expect(540 * 0.8).toBe(432);
  });
});
