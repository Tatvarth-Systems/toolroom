import { expect, it } from "vitest";

import { convertGas, gasBill } from "./logic";

const GAS = { gross: 10_000, density: 1000 / 1325 };

it("agrees with PPAC's conversions", () => {
  expect(convertGas(1, "mmbtu", GAS).scm).toBeCloseTo(25.2, 9);
  expect(convertGas(1, "t", GAS).scm).toBeCloseTo(1325, 9);
  expect(convertGas(1, "scm", GAS).scf).toBeCloseTo(35.31, 9);
  // PPAC: 1 kWh is 860 kcal and 1 kcal is 4.187 kJ.
  expect(convertGas(860, "kwh", GAS).gcal * 1e6).toBeCloseTo(860 * 860, -3);
  expect(convertGas(1, "gcal", GAS).gj).toBeCloseTo(4.187, 3);
});

it("converts there and back", () => {
  const all = convertGas(500, "kg", { gross: 9300, density: 0.76 });
  expect(
    convertGas(all.gj, "gj", { gross: 9300, density: 0.76 }).kg,
  ).toBeCloseTo(500, 9);
});

it("bills by volume, by gross and by net heat", () => {
  const bill = { scm: 25_200, gross: 10_000, price: 1000, fixed: 0, tax: 0 };
  expect(gasBill({ ...bill, basis: "gross" }).total).toBeCloseTo(1_000_000, 6);
  expect(gasBill({ ...bill, basis: "net" }).total).toBeCloseTo(900_000, 6);
  expect(gasBill({ ...bill, price: 40, basis: "scm" }).total).toBe(1_008_000);
  expect(
    gasBill({ ...bill, basis: "gross", fixed: 1000, tax: 10 }).total,
  ).toBeCloseTo(1_101_100, 6);
});
