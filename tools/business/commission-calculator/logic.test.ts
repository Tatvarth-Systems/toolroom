import { describe, expect, it } from "vitest";

import { calculateCommission, slabsRise, type Slab } from "./logic";

const slabs: Slab[] = [
  { upTo: 300_000, rate: 2 },
  { upTo: 600_000, rate: 3 },
  { upTo: Infinity, rate: 5 },
];

describe("calculateCommission", () => {
  it("pays each slab's rate on its own part (the example on the page)", () => {
    const result = calculateCommission(800_000, slabs, "portion");
    expect(result.shares.map((share) => share.commission)).toEqual([
      6000, 9000, 10_000,
    ]);
    expect(result.commission).toBe(25_000);
    expect(result.effectiveRate).toBe(3.125);
  });

  it("pays the top rate on everything under the other method", () => {
    expect(calculateCommission(800_000, slabs, "whole").commission).toBe(
      40_000,
    );
    expect(calculateCommission(600_000, slabs, "whole").commission).toBe(
      18_000,
    );
    expect(calculateCommission(600_001, slabs, "whole").commission).toBeCloseTo(
      30_000.05,
      2,
    );
  });

  it("handles one flat rate and no sales", () => {
    const flat = [{ upTo: Infinity, rate: 4 }];
    expect(calculateCommission(250_000, flat, "portion").commission).toBe(
      10_000,
    );
    expect(calculateCommission(0, slabs, "portion")).toMatchObject({
      commission: 0,
      effectiveRate: 0,
    });
  });

  it("notices slabs out of order", () => {
    expect(slabsRise(slabs)).toBe(true);
    expect(slabsRise([slabs[1], slabs[0], slabs[2]])).toBe(false);
    expect(slabsRise([slabs[0], slabs[0]])).toBe(false);
  });
});
