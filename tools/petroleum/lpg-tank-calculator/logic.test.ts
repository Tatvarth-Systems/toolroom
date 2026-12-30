import { expect, it } from "vitest";

import { densityAt, fillingDensity, tankOf, vapourDensity } from "./logic";

it("agrees with Measurement Canada's factors for propane", () => {
  // Volume correction factors for 510 kg/m³ at 15°C, June 2019, from ASTM-IP table 54.
  expect(densityAt(510, 40) / 510).toBeCloseTo(0.9224, 3);
  expect(densityAt(510, 15)).toBeCloseTo(510, 9);
});

it("agrees with the reference equations for the pure gases", () => {
  // CoolProp, saturated liquid and vapour at 30°C.
  expect(densityAt(507.5, 30)).toBeCloseTo(484.4, 0);
  expect(densityAt(584, 30)).toBeCloseTo(566.7, 0);
  expect(vapourDensity(507.5, 30, 10.79 - 1.01325)).toBeCloseTo(23.45, 0);
  expect(vapourDensity(584, 30, 2.83 - 1.01325)).toBeCloseTo(7.14, 0);
});

it("reads the filling table of IS 6044", () => {
  expect(fillingDensity(505)).toBe(42);
  expect(fillingDensity(540)).toBe(46);
  expect(fillingDensity(544.4)).toBe(46);
  expect(fillingDensity(545)).toBe(47);
  expect(fillingDensity(584)).toBe(51);
});

it("never lets a tank filled to the limit become full of liquid at 55°C", () => {
  for (let at15 = 505; at15 <= 584; at15 += 1) {
    const { most } = tankOf({
      capacity: 1000,
      percent: 0,
      at15,
      celsius: 30,
      gauge: 5,
    });
    expect(most / densityAt(at15, 55), String(at15)).toBeLessThan(1);
  }
});

it("weighs a tank", () => {
  const tank = tankOf({
    capacity: 20_000,
    percent: 50,
    at15: 540,
    celsius: 30,
    gauge: 6,
  });
  expect(tank.density).toBeCloseTo(519, 0);
  expect(tank.liquid).toBeCloseTo(5190, -1);
  expect(tank.vapour / tank.total).toBeLessThan(0.035);
  expect(tank.most).toBeCloseTo(9191.7, 1);
});
