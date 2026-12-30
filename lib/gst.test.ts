import { describe, expect, it } from "vitest";

import { addGst, removeGst } from "./gst";

describe("addGst", () => {
  it("splits tax into equal halves within a state", () => {
    expect(addGst(10000, 18, "intra")).toEqual({
      taxable: 10000,
      cgst: 900,
      sgst: 900,
      igst: 0,
      tax: 1800,
      total: 11800,
    });
  });

  it("charges IGST between states", () => {
    expect(addGst(10000, 18, "inter")).toMatchObject({
      cgst: 0,
      sgst: 0,
      igst: 1800,
      total: 11800,
    });
  });

  it("keeps CGST and SGST equal on awkward amounts", () => {
    const result = addGst(99.99, 5, "intra");
    expect(result.cgst).toBe(2.5);
    expect(result.sgst).toBe(2.5);
    expect(result.total).toBe(104.99);
  });

  it("handles the 0.25% rate and no GST", () => {
    expect(addGst(100000, 0.25, "intra")).toMatchObject({
      cgst: 125,
      tax: 250,
    });
    expect(addGst(500, 0, "intra")).toMatchObject({ tax: 0, total: 500 });
  });
});

describe("removeGst", () => {
  it("divides by one plus the rate instead of taking the rate off", () => {
    expect(removeGst(1180, 18, "inter")).toMatchObject({
      taxable: 1000,
      igst: 180,
      total: 1180,
    });
    expect(removeGst(1000, 18, "intra")).toMatchObject({
      taxable: 847.46,
      cgst: 76.27,
      sgst: 76.27,
      total: 1000,
    });
  });

  it("always adds back to the price, to the paisa", () => {
    for (const rate of [0.25, 1.5, 3, 5, 12, 18, 28, 40]) {
      for (let paise = 1; paise < 60000; paise += 137) {
        const price = paise / 100;
        for (const supply of ["intra", "inter"] as const) {
          const result = removeGst(price, rate, supply);
          expect(result.total).toBe(price);
          expect(result.cgst).toBe(result.sgst);
        }
      }
    }
  });
});
