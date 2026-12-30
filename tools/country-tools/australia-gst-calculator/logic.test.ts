import { describe, expect, it } from "vitest";

import { calculateSalesTax } from "@/lib/sales-tax";

import { GST, needsTaxInvoice } from "./logic";

const parts = [GST];

describe("the examples on the page", () => {
  it("finds one-eleventh of the price, as in the business.gov.au example", () => {
    expect(
      calculateSalesTax({ mode: "remove", amount: 1100, parts }),
    ).toMatchObject({ net: 1000, tax: 100 });
  });

  it("splits a receipt with GST-free items", () => {
    expect(
      calculateSalesTax({ mode: "remove", amount: 86, parts, untaxed: 20 }),
    ).toMatchObject({ net: 60, tax: 6 });
    expect(Math.round((86 / 11) * 100) / 100).toBe(7.82);
  });

  it("adds 10%", () => {
    expect(
      calculateSalesTax({ mode: "add", amount: 350, parts }),
    ).toMatchObject({ tax: 35, total: 385 });
  });
});

describe("needsTaxInvoice", () => {
  it("starts above $82.50", () => {
    expect(needsTaxInvoice(82.5)).toBe(false);
    expect(needsTaxInvoice(82.51)).toBe(true);
  });
});
