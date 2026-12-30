import { expect, it } from "vitest";

import { convertAll, PRODUCTS, yearlyTonnes } from "./logic";

it("gives the barrels in a tonne that PPAC prints", () => {
  const printed: Record<string, number> = {
    crude: 7.33,
    petrol: 8.88,
    diesel: 7.61,
    atf: 8.1,
    kerosene: 8.08,
    lpg: 11.6,
    ldo: 7.37,
  };
  for (const { value, kl } of PRODUCTS.filter(({ value }) => value in printed))
    expect(
      Math.abs(convertAll(1, "t", 1000 / kl).bbl - printed[value]),
      value,
    ).toBeLessThan(0.04);
  // PPAC prints 6.74 barrels for furnace oil, which doesn't fit its own 1.0424 KL.
  expect(convertAll(1, "t", 1000 / 1.0424).bbl).toBeCloseTo(6.56, 2);
});

it("turns amounts there and back", () => {
  const all = convertAll(1000, "bbl", 850);
  expect(all.kl).toBeCloseTo(158.987, 3);
  expect(all.gal).toBeCloseTo(42_000, 6);
  expect(all.t).toBeCloseTo(135.139, 3);
  expect(convertAll(all.lt, "lt", 850).bbl).toBeCloseTo(1000, 9);
});

it("agrees with PPAC on a million barrels a day", () => {
  expect(yearlyTonnes(1e6, 1000 / 1.17)).toBeCloseTo(49.6, 0);
});
