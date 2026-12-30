import { expect, it } from "vitest";

import { betweenLines, stockOf } from "./logic";

it("turns a dip into KL at 15°C and tonnes", () => {
  // Factor of table 54B for 839 at 32.5°C, published as 0.98515.
  const stock = stockOf(
    { total: 1010, water: 10, celsius: 32.5, roof: 0 },
    839,
    "products",
  );
  expect(stock.observed).toBe(1000);
  expect(stock.standard).toBeCloseTo(985.15, 1);
  expect(stock.mass).toBeCloseTo(985.15 * 0.839, 1);
  expect(stock.weight).toBeCloseTo(985.15 * 0.8379, 1);
});

it("takes off what a floating roof displaces", () => {
  const stock = stockOf(
    { total: 1000, water: 0, celsius: 15, roof: 74 },
    740,
    "products",
  );
  expect(stock.displaced).toBeCloseTo(100, 9);
  // The roof's own weight is the product that is missing.
  expect(740 - stock.mass).toBeCloseTo(74, 9);
});

it("reads between chart lines", () => {
  const [low, high] = [
    { dip: 450, volume: 3000 },
    { dip: 451, volume: 3008 },
  ];
  expect(betweenLines(450.25, low, high)).toBeCloseTo(3002, 9);
  expect(betweenLines(452, low, high)).toBeUndefined();
  expect(betweenLines(450, high, low)).toBeUndefined();
});
