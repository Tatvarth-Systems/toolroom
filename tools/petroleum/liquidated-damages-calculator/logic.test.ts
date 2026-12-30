import { expect, it } from "vitest";

import { chargedWeeks, damagesFor } from "./logic";

const LATE = {
  value: 5_000_000,
  days: 23,
  weekly: 0.5,
  most: 5,
  part: "whole",
} as const;

it("counts a part week in three ways", () => {
  expect(chargedWeeks(23, "whole")).toBe(4);
  expect(chargedWeeks(23, "drop")).toBe(3);
  expect(chargedWeeks(23, "day")).toBeCloseTo(3.2857, 4);
  for (const part of ["whole", "drop", "day"] as const) {
    expect(chargedWeeks(21, part)).toBe(3);
    expect(chargedWeeks(0, part)).toBe(0);
  }
});

it("charges half a percent a week", () => {
  expect(damagesFor(LATE).amount).toBe(100_000);
  expect(damagesFor({ ...LATE, part: "drop" }).amount).toBe(75_000);
  expect(damagesFor({ ...LATE, part: "day" }).amount).toBe(82_142.86);
});

it("stops at the cap", () => {
  const late = damagesFor({ ...LATE, days: 100 });
  expect(late.amount).toBe(250_000);
  expect(late.uncapped).toBe(375_000);
  expect(late.isCapped).toBe(true);
  expect(damagesFor({ ...LATE, days: 70 }).isCapped).toBe(false);
});

it("finds the first day at the cap", () => {
  for (const part of ["whole", "drop", "day"] as const)
    for (const [weekly, most] of [
      [0.5, 5],
      [1, 10],
      [0.7, 5],
    ]) {
      const terms = { ...LATE, part, weekly, most };
      const { capDay } = damagesFor(terms);
      expect(damagesFor({ ...terms, days: capDay }).percent).toBeCloseTo(most);
      expect(damagesFor({ ...terms, days: capDay - 1 }).percent).toBeLessThan(
        most,
      );
    }
});
