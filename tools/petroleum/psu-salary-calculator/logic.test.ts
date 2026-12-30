import { expect, it } from "vitest";

import { arrearsOf, monthOf, rentPercent } from "./logic";
import { IDA_BEFORE, IDA_HISTORY, IDA_NOW, SCALES } from "./rates";

it("raises the house rent when IDA passes 25% and 50%", () => {
  expect([25, 25.1, 50, 50.1].map((ida) => rentPercent("X", ida))).toEqual([
    24, 27, 27, 30,
  ]);
  expect([20, 30, 60].map((ida) => rentPercent("Y", ida))).toEqual([
    16, 18, 20,
  ]);
  expect([-1.1, 30, 60].map((ida) => rentPercent("Z", ida))).toEqual([
    8, 9, 10,
  ]);
  expect(rentPercent("none", 60)).toBe(0);
});

it("adds up a month", () => {
  expect(
    monthOf({
      basic: 60_000,
      ida: 59.1,
      city: "X",
      perks: 35,
      fund: 12,
      other: 1_000,
    }),
  ).toEqual({
    allowance: 35_460,
    rentRate: 30,
    rent: 18_000,
    extras: 21_000,
    gross: 134_460,
    provident: 11_455,
    net: 122_005,
  });
});

it("finds the arrears of a late order", () => {
  expect(
    arrearsOf({
      basic: 40_000,
      before: 55.7,
      after: 59.1,
      months: 1,
      fund: 12,
    }),
  ).toEqual({
    monthly: 1_360,
    house: 0,
    gross: 1_360,
    provident: 163,
    net: 1_197,
  });
  expect(
    arrearsOf({
      basic: 100_000,
      before: 49,
      after: 51.8,
      months: 2,
      fund: 12,
      rent: 3,
    }).gross,
  ).toBe(11_600);
});

it("keeps the current rates in step with the history", () => {
  const latest = IDA_HISTORY[0][1];
  expect(latest.at(-1)).toBe(IDA_NOW);
  expect(latest.at(-2)).toBe(IDA_BEFORE);
  for (const { from, to } of SCALES) expect(to).toBeGreaterThan(from);
});
