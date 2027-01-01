import { expect, it } from "vitest";

import { leavePay, taxFreeLeave } from "./logic";

it("pays 300 days as ten months", () => {
  const paid = leavePay({ pay: 238_650, earned: 300, half: 100, most: 300 });
  expect(paid.amount).toBe(2_386_500);
  expect(paid.halfDays).toBe(0);
  expect(paid.lostDays).toBe(100);
});

it("fills up with half-pay leave at half the rate", () => {
  expect(
    leavePay({ pay: 90_000, earned: 240, half: 200, most: 300 }),
  ).toMatchObject({
    day: 3_000,
    earnedDays: 240,
    halfDays: 60,
    lostDays: 140,
    forEarned: 720_000,
    forHalf: 90_000,
    amount: 810_000,
  });
});

it("takes the lowest of the four limits", () => {
  const base = {
    average: 90_000,
    earnedDays: 360,
    years: 12,
    received: 1_080_000,
    claimed: 0,
  };
  // Ten months of pay are lower than 360 days of leave.
  expect(taxFreeLeave(base).amount).toBe(900_000);
  // Eight years allow 240 days.
  expect(taxFreeLeave({ ...base, years: 8 }).amount).toBe(720_000);
  expect(taxFreeLeave({ ...base, received: 500_000 }).amount).toBe(500_000);
  expect(taxFreeLeave({ ...base, claimed: 2_000_000 }).amount).toBe(500_000);
  expect(taxFreeLeave({ ...base, claimed: 3_000_000 }).amount).toBe(0);
});

it("stops at 25 lakh", () => {
  expect(
    taxFreeLeave({
      average: 300_000,
      earnedDays: 300,
      years: 30,
      received: 3_000_000,
      claimed: 0,
    }).amount,
  ).toBe(2_500_000);
});

it("counts all leave at credit, not only the days that are paid", () => {
  const { forEarned } = leavePay({
    pay: 100_000,
    earned: 100,
    half: 0,
    most: 60,
  });
  expect(
    taxFreeLeave({
      average: 90_000,
      earnedDays: 100,
      years: 10,
      received: forEarned,
      claimed: 0,
    }).amount,
  ).toBe(200_000);
});
