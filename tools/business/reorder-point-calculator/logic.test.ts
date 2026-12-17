import { describe, expect, it } from "vitest";

import { calculateReorder, type ReorderInput } from "./logic";

const example: ReorderInput = {
  daily: 12,
  leadDays: 7,
  seasonRise: 0,
  buffer: { kind: "days", days: 4 },
  stock: 180,
  coverDays: 30,
  packSize: 48,
};

describe("calculateReorder", () => {
  it("adds a buffer to the sales made while waiting (the example on the page)", () => {
    expect(calculateReorder(example)).toEqual({
      daily: 12,
      duringLead: 84,
      safetyStock: 48,
      reorderPoint: 132,
      daysLeft: 15,
      daysToOrder: 4,
      orderUnits: 384,
      cartons: 8,
    });
  });

  it("covers the worst case so far when asked", () => {
    const buffer = { kind: "worst", maxDaily: 20, maxLeadDays: 10 } as const;
    expect(calculateReorder({ ...example, buffer })).toMatchObject({
      safetyStock: 116,
      reorderPoint: 200,
    });
    const easy = { kind: "worst", maxDaily: 5, maxLeadDays: 3 } as const;
    expect(calculateReorder({ ...example, buffer: easy }).safetyStock).toBe(0);
  });

  it("raises everything for a busy season", () => {
    expect(calculateReorder({ ...example, seasonRise: 50 })).toMatchObject({
      daily: 18,
      reorderPoint: 198,
      orderUnits: 576,
      cartons: 12,
    });
    expect(
      calculateReorder({ ...example, seasonRise: 50 }).daysToOrder,
    ).toBeLessThan(0);
  });

  it("leaves out what it can't know", () => {
    const { stock, coverDays, packSize, ...bare } = example;
    expect(stock && coverDays && packSize).toBeTruthy();
    expect(calculateReorder(bare)).toMatchObject({
      reorderPoint: 132,
      daysLeft: undefined,
      orderUnits: undefined,
    });
    expect(calculateReorder({ ...example, daily: 0 }).daysLeft).toBeUndefined();
    expect(
      calculateReorder({ ...example, packSize: undefined }).orderUnits,
    ).toBe(360);
  });

  it("rounds part units up without adding one for float dust", () => {
    expect(
      calculateReorder({ ...example, daily: 1.1, leadDays: 10 }),
    ).toMatchObject({ duringLead: 11, safetyStock: 5 });
  });
});
