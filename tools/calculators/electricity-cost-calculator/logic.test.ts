import { describe, expect, it } from "vitest";

import { checkSlabs, slabBill, unitsUsed, type Slab } from "./logic";

const SLABS: Slab[] = [
  { upTo: 100, rate: 4 },
  { upTo: 300, rate: 6 },
  { rate: 8 },
];

describe("unitsUsed", () => {
  // The table in the article.
  it.each([
    [1500, 6, 1, 270],
    [75, 14, 3, 94.5],
    [28, 14, 3, 35.28],
    [2000, 0.5, 1, 30],
    [100, 5, 1, 15],
    [1200, 0.25, 1, 9],
    [10, 24, 1, 7.2],
  ])("%d W for %d hours × %d", (watts, hours, quantity, units) =>
    expect(unitsUsed({ watts, hours, quantity }, 30)).toBeCloseTo(units, 8),
  );
});

describe("slabBill", () => {
  it("charges each slab at its own rate", () => {
    const bill = slabBill(260, SLABS, "each", 100, 5);
    expect(bill.lines.map(({ cost }) => cost)).toEqual([400, 960]);
    expect(bill).toMatchObject({
      energy: 1360,
      tax: 73,
      total: 1533,
      nextRate: 6,
    });
  });

  it("charges everything at the top rate when the tariff says so", () => {
    expect(slabBill(300, SLABS, "top").total).toBe(1800);
    expect(slabBill(301, SLABS, "top").total).toBe(2408);
  });

  it("handles the edges of slabs", () => {
    expect(slabBill(100, SLABS, "each")).toMatchObject({
      energy: 400,
      nextRate: 6,
    });
    expect(slabBill(0, SLABS, "each", 50)).toMatchObject({
      energy: 0,
      total: 50,
    });
    expect(slabBill(500, SLABS.slice(0, 2), "each").energy).toBe(400 + 400 * 6);
  });
});

describe("checkSlabs", () => {
  it("spots limits that don't rise or are missing", () => {
    expect(checkSlabs(SLABS)).toBeUndefined();
    expect(
      checkSlabs([
        { upTo: 100, rate: 1 },
        { upTo: 100, rate: 2 },
      ]),
    ).toMatch(/Slab 2 must end above 100/);
    expect(checkSlabs([{ rate: 1 }, { upTo: 100, rate: 2 }])).toMatch(
      /Slab 1 needs/,
    );
  });
});
