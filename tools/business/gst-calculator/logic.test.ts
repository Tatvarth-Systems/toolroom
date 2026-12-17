import { describe, expect, it } from "vitest";

import { calculateGst } from "./logic";

describe("calculateGst", () => {
  it("adds GST (the worked example on the page)", () => {
    expect(
      calculateGst({ mode: "add", supply: "intra", amount: 25000, rate: 18 }),
    ).toMatchObject({ cgst: 2250, sgst: 2250, tax: 4500, total: 29500 });
  });

  it("removes GST (the worked example on the page)", () => {
    expect(
      calculateGst({ mode: "remove", supply: "inter", amount: 2360, rate: 18 }),
    ).toMatchObject({ taxable: 2000, igst: 360, total: 2360 });
  });

  it("matches the divide-by table on the page", () => {
    const taxIn100 = [3, 5, 18, 40].map(
      (rate) =>
        calculateGst({ mode: "remove", supply: "inter", amount: 100, rate })!
          .tax,
    );
    expect(taxIn100).toEqual([2.91, 4.76, 15.25, 28.57]);
  });

  it("waits for both figures", () => {
    expect(
      calculateGst({ mode: "add", supply: "intra", rate: 18 }),
    ).toBeUndefined();
    expect(
      calculateGst({ mode: "add", supply: "intra", amount: 100 }),
    ).toBeUndefined();
  });

  it("gives zeros for a zero amount", () => {
    expect(
      calculateGst({ mode: "remove", supply: "intra", amount: 0, rate: 18 }),
    ).toMatchObject({ taxable: 0, tax: 0, total: 0 });
  });
});
