import { expect, it } from "vitest";

import { splitShortage } from "./logic";

const LOAD = { loaded: 12_000, loadedAt: 38, received: 11_920, receivedAt: 32 };

it("splits a shortage into cooling and loss", () => {
  const { shortage, byTemperature, real, perDegree } = splitShortage(
    LOAD,
    745,
    "products",
  );
  expect(shortage).toBe(80);
  // Petrol of 745 grows by about 0.121% for each °C.
  expect(byTemperature).toBeGreaterThan(85);
  expect(byTemperature).toBeLessThan(92);
  expect(byTemperature + real).toBeCloseTo(shortage, 9);
  expect(perDegree).toBeCloseTo(byTemperature / 6, 0);
});

it("explains nothing without a change of temperature, and a gain when it warms", () => {
  expect(
    splitShortage({ ...LOAD, receivedAt: 38 }, 745, "products").byTemperature,
  ).toBeCloseTo(0, 9);
  expect(
    splitShortage({ ...LOAD, receivedAt: 42 }, 830, "products").byTemperature,
  ).toBeLessThan(0);
});
