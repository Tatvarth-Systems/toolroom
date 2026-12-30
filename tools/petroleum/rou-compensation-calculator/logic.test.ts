import { expect, it } from "vitest";

import { compensation, LAND_UNITS } from "./logic";

const ACRE = LAND_UNITS[0].size;

it("adds ten per cent of the land and the damage", () => {
  const result = compensation({
    area: ACRE / 2,
    value: 40_00_000,
    unit: ACRE,
    percent: 10,
    crops: [{ area: ACRE / 2, yield: 20, price: 2400 }],
    trees: [
      { count: 3, value: 8000 },
      { count: 1, value: 1500 },
    ],
    other: 5000,
    share: 50,
    daysLate: 365,
  });
  expect(result.market).toBeCloseTo(20_00_000, 6);
  expect(result.user).toBeCloseTo(2_00_000, 6);
  expect(result.cropLoss).toBeCloseTo(24_000, 6);
  expect(result.treeLoss).toBe(25_500);
  expect(result.total).toBeCloseTo(2_54_500, 6);
  expect(result.own).toBeCloseTo(1_27_250, 6);
  expect(result.interest).toBeCloseTo(7635, 6);
});

it("keeps the land units in step", () => {
  const size = Object.fromEntries(LAND_UNITS.map((u) => [u.value, u.size]));
  expect(size.guntha! * 40).toBeCloseTo(size.acre!, 6);
  expect(size.cent! * 100).toBeCloseTo(size.acre!, 6);
});
