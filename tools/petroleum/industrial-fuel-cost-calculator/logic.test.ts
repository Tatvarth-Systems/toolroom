import { expect, it } from "vitest";

import { compareFuel, costOfHeat, FUELS, type Fuel } from "./logic";

/** Finds a fuel by its name. */
const fuel = (name: string): Fuel => FUELS.find(({ value }) => value === name)!;

it("holds the usual heat values", () => {
  expect(fuel("lpg").heat).toBeCloseTo(11_298, -1);
  expect(fuel("fo").heat).toBeCloseTo(9650, -1);
  expect(fuel("diesel").heat).toBeCloseTo(8524, -1);
  expect(fuel("power").heat).toBeCloseTo(860, 0);
});

it("works out the cost of heat", () => {
  expect(costOfHeat({ price: 45, heat: 9000, efficiency: 90 })).toBeCloseTo(
    5555.56,
    2,
  );
});

it("finds units, cost and the price that draws level", () => {
  const now = { price: 50, heat: 9600, efficiency: 80, carbon: 77.4 };
  const next = { price: 48, heat: 9000, efficiency: 90, carbon: 56.1 };
  const result = compareFuel(next, now, 1000);
  expect(result.units).toBeCloseTo(948.148, 3);
  expect(result.cost).toBeCloseTo(45_511.11, 2);
  expect(result.parity).toBeCloseTo(52.734, 3);
  const same = compareFuel(now, now, 1000);
  expect(same.units).toBeCloseTo(1000, 9);
  // 1,000 kg of furnace oil make about 3.1 tonnes of CO₂.
  expect(compareFuel(fuel("fo"), fuel("fo"), 1000).carbon).toBeCloseTo(
    3.127,
    3,
  );
});
