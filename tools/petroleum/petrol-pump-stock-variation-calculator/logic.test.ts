import { expect, it } from "vitest";

import { checkStock, PRODUCTS } from "./logic";

const BASE = {
  opening: 9000,
  receipts: 36_000,
  metered: 34_150,
  returned: 150,
  closing: 10_700,
  days: 30,
  shrinkage: 0,
  rates: PRODUCTS[0].rates,
};

it("follows annexure 9 and the handling loss", () => {
  const result = checkStock(BASE);
  expect(result.sold).toBe(34_000);
  expect(result.book).toBe(11_000);
  expect(result.variation).toBe(-300);
  expect(result.tolerance).toBeCloseTo(428, 9);
  expect(result.handling).toBeCloseTo(255, 9);
  expect(result.verdict).toBe("within");
  expect(checkStock({ ...BASE, closing: 10_200 }).verdict).toBe("short");
  expect(checkStock({ ...BASE, closing: 11_600 }).verdict).toBe("over");
});

it("uses the lower rate beyond 600 KL a year", () => {
  const { limit, handling } = checkStock({
    ...BASE,
    days: 73,
    metered: 200_150,
    receipts: 200_000,
  });
  expect(limit).toBeCloseTo(120_000, 6);
  expect(handling).toBeCloseTo(120_000 * 0.0075 + 80_000 * 0.006, 6);
});

it("takes shrinkage off the receipts", () => {
  expect(checkStock({ ...BASE, shrinkage: 0.63 }).book).toBeCloseTo(
    11_000 - 226.8,
    9,
  );
});
