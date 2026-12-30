import { expect, it } from "vitest";

import { likelyRange, ratesOf } from "./logic";

const NONE = {
  hours: 400_000,
  deaths: 0,
  lost: 0,
  restricted: 0,
  medical: 0,
  days: 0,
  charged: 0,
};

it("matches the usual example of OSHA's formula", () => {
  // 15 recordable cases in 400,000 hours are 7.5 for every 200,000 hours.
  expect(ratesOf({ ...NONE, medical: 15 }, 200_000).recordableRate).toBe(7.5);
});

it("counts by IS 3786 and IOGP", () => {
  const rates = ratesOf(
    {
      ...NONE,
      hours: 1_000_000,
      deaths: 1,
      lost: 2,
      restricted: 3,
      medical: 4,
      days: 50,
    },
    1_000_000,
  );
  expect(rates.lostRate).toBe(3);
  expect(rates.recordableRate).toBe(10);
  expect(rates.severity).toBe(6050);
  expect(rates.dart).toBe(5);
  expect(rates.fatal).toBe(100);
});

it("gives the exact limits printed in statistics tables", () => {
  for (const [count, low, high] of [
    [0, 0, 3.689],
    [1, 0.0253, 5.572],
    [5, 1.623, 11.668],
    [10, 4.795, 18.39],
  ]) {
    const [least, most] = likelyRange(count);
    expect(least).toBeCloseTo(low, 2);
    expect(most).toBeCloseTo(high, 2);
  }
});
