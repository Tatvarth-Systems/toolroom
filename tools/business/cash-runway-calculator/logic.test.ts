import { describe, expect, it } from "vitest";

import { calculateRunway, cutNeeded, type RunwayInput } from "./logic";

const example: RunwayInput = {
  cash: 900_000,
  income: 250_000,
  growth: 0,
  expenses: 370_000,
  oneOff: 0,
  oneOffMonth: 1,
};

describe("calculateRunway", () => {
  it("divides cash by burn when nothing changes (the example on the page)", () => {
    const { months, burn, path } = calculateRunway(example);
    expect(burn).toBe(120_000);
    expect(months).toBe(7.5);
    expect(path).toHaveLength(8);
    expect(path[6].balance).toBe(60_000);
  });

  it("counts a single payment in its month", () => {
    const result = calculateRunway({
      ...example,
      oneOff: 180_000,
      oneOffMonth: 3,
    });
    expect(result.months).toBe(6);
    expect(result.path[2].balance).toBe(360_000);
  });

  it("lasts when income covers spending, or grows in time", () => {
    expect(calculateRunway({ ...example, income: 370_000 }).months).toBe(
      undefined,
    );
    expect(calculateRunway({ ...example, growth: 10 }).months).toBeUndefined();
    expect(calculateRunway({ ...example, growth: 2 }).months).toBeGreaterThan(
      7.5,
    );
  });

  it("runs out even from a profit when collections shrink", () => {
    const { months } = calculateRunway({
      ...example,
      income: 400_000,
      growth: -10,
    });
    expect(months).toBeGreaterThan(5);
  });

  it("gives no time at all with no cash", () => {
    expect(calculateRunway({ ...example, cash: 0 }).months).toBe(0);
  });
});

describe("cutNeeded", () => {
  it("makes the cash last exactly as long as asked", () => {
    const cut = cutNeeded(example, 12);
    expect(cut).toBe(45_000);
    const { months } = calculateRunway({
      ...example,
      expenses: example.expenses - cut,
    });
    expect(months).toBe(12);
  });

  it("also covers an early payment, and asks for nothing when cash is enough", () => {
    const input = { ...example, oneOff: 900_000, oneOffMonth: 2 };
    expect(cutNeeded(input, 12)).toBe(120_000);
    expect(cutNeeded(example, 6)).toBe(0);
  });
});
