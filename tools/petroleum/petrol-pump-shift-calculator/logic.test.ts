import { expect, it } from "vitest";

import { nozzleSale, totalSales } from "./logic";

it("multiplies litres by the price, without the testing", () => {
  const { sold, amount } = nozzleSale(
    { product: "ms", opening: 1000, closing: 1505, testing: 5 },
    { before: 100 },
  );
  expect(sold).toBe(500);
  expect(amount).toBe(50_000);
});

it("splits a nozzle at a change of price", () => {
  const { amount } = nozzleSale(
    { product: "ms", opening: 1000, closing: 1505, testing: 5, change: 1205 },
    { before: 100, after: 102 },
  );
  expect(amount).toBe(200 * 100 + 300 * 102);
});

it("adds up by product", () => {
  const { products, amount } = totalSales(
    [
      { product: "ms", opening: 0, closing: 10, testing: 0 },
      { product: "ms", opening: 0, closing: 20, testing: 0 },
      { product: "hsd", opening: 0, closing: 5, testing: 0 },
    ],
    { ms: { before: 100 }, hsd: { before: 90 } },
  );
  expect(products.ms).toEqual({ sold: 30, amount: 3000 });
  expect(amount).toBe(3450);
});
