import { describe, expect, it } from "vitest";

import { DESTINATIONS, landImport, type Import } from "./logic";

/** Builds the example of the page for a destination. */
const order = (value: string, more: Partial<Import> = {}): Import => {
  const place = DESTINATIONS.find((item) => item.value === value)!;
  return {
    products: [{ quantity: 500, price: 8, dutyRate: 6 }],
    exchange: 1,
    freight: 600,
    insurance: 40,
    local: 250,
    dutyBase: place.dutyBase,
    taxRate: Number(place.taxRate),
    taxOnFreight: place.taxOnFreight,
    taxOnLocal: place.taxOnLocal,
    reclaimTax: true,
    usFees: value === "us" ? "sea" : "none",
    ...more,
  };
};

describe("landImport", () => {
  it("gives the US example on the page", () => {
    const result = landImport(order("us"));
    expect(result).toMatchObject({
      duty: 240,
      processing: 34.58,
      harbor: 5,
      tax: 0,
      landed: 5169.58,
    });
    expect(result.products[0].each).toBeCloseTo(10.34, 2);
    expect(result.landed / result.goods).toBeCloseTo(1.292, 3);
  });

  it("gives the UK example, with duty on freight and VAT on local costs too", () => {
    expect(landImport(order("uk"))).toMatchObject({
      dutyValue: 4640,
      duty: 278.4,
      taxValue: 5168.4,
      tax: 1033.68,
      landed: 5168.4,
      cash: 6202.08,
    });
    const kept = landImport(order("uk", { reclaimTax: false }));
    expect(kept.landed).toBe(6202.08);
    expect(kept.cash).toBe(6202.08);
  });

  it("leaves freight out of Canadian GST and in Australian GST", () => {
    expect(landImport(order("ca"))).toMatchObject({ duty: 240, tax: 212 });
    expect(landImport(order("au"))).toMatchObject({ duty: 240, tax: 488 });
  });

  it("follows the border force's own example for Australia", () => {
    const result = landImport(
      order("au", {
        products: [{ quantity: 1, price: 2000, dutyRate: 5 }],
        freight: 150,
        insurance: 0,
        local: 0,
      }),
    );
    expect(result).toMatchObject({ duty: 100, taxValue: 2250, tax: 225 });
  });

  it("keeps the processing fee between its limits, and harbor fees at sea", () => {
    /** Finds the fees for goods of a value. */
    const fees = (price: number, usFees: "air" | "sea" | "none") =>
      landImport(
        order("us", {
          usFees,
          products: [{ quantity: 1, price, dutyRate: 0 }],
        }),
      );
    expect(fees(3000, "air").processing).toBe(34.58);
    expect(fees(100_000, "air").processing).toBe(346.4);
    expect(fees(1_000_000, "sea").processing).toBe(670.86);
    expect(fees(100_000, "sea").harbor).toBe(125);
    expect(fees(100_000, "air").harbor).toBe(0);
    expect(fees(100_000, "none").processing).toBe(0);
  });

  it("splits shared costs by value and converts prices", () => {
    const result = landImport(
      order("uk", {
        exchange: 0.8,
        products: [
          { quantity: 100, price: 30, dutyRate: 0 },
          { quantity: 50, price: 20, dutyRate: 10 },
        ],
      }),
    );
    expect(result.goods).toBe(3200);
    expect(result.products.map(({ carriage }) => carriage)).toEqual([480, 160]);
    expect(result.duty).toBe(96);
    const sum = result.products.reduce((all, { landed }) => all + landed, 0);
    expect(sum).toBeCloseTo(result.landed, 1);
  });
});
