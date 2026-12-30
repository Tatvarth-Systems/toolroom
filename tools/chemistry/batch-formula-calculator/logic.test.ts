import { describe, expect, it } from "vitest";

import { planBatch, type Batch } from "./logic";

describe("batch formula", () => {
  it("scales a percent formula, corrects for purity and takes the water back", () => {
    // By hand: 30 kg of pure SLES at 70% is 42.857 kg; its 12.857 kg of water come off the 68 kg.
    const batch = planBatch(
      [
        { name: "SLES", share: 30, purity: 70, price: 100 },
        { name: "Salt", share: 2, purity: 100, price: 10 },
        { name: "Water", purity: 100 },
      ],
      100,
      "percent",
    ) as Batch;
    expect(batch.lines.map(({ weigh }) => weigh)).toEqual([
      expect.closeTo(42.857, 3),
      expect.closeTo(2),
      expect.closeTo(55.143, 3),
    ]);
    expect(batch.total).toBeCloseTo(100);
    expect(batch.cost).toBeCloseTo(4305.71, 2);
    expect(batch.unpriced).toBe(1);
    expect(batch.lines[2].percent).toBe(68);
  });

  it("scales parts by their sum", () => {
    const batch = planBatch(
      [
        { name: "Resin", share: 100, purity: 100 },
        { name: "Hardener", share: 25, purity: 100 },
      ],
      50,
      "parts",
    ) as Batch;
    expect(batch.lines.map(({ weigh }) => weigh)).toEqual([40, 10]);
  });

  it("weighs in more than the batch when nothing takes the water back", () => {
    const batch = planBatch(
      [
        { name: "Acid", share: 50, purity: 50 },
        { name: "Filler", share: 50, purity: 100 },
      ],
      10,
      "percent",
    ) as Batch;
    expect(batch.total).toBeCloseTo(15);
  });

  it("says why a formula can't be made", () => {
    const water = { name: "Water", purity: 100 };
    expect(planBatch([water, water], 1, "percent")).toMatch(/Only one/);
    expect(planBatch([water], 1, "parts")).toMatch(/parts/);
    expect(
      planBatch([{ name: "A", share: 101, purity: 100 }], 1, "percent"),
    ).toMatch(/more than 100/);
    expect(
      planBatch([{ name: "A", share: 60, purity: 50 }, water], 1, "percent"),
    ).toMatch(/no room/);
    expect(
      planBatch([{ name: "A", share: 0, purity: 50 }], 1, "parts"),
    ).toMatch(/shares/);
  });
});
