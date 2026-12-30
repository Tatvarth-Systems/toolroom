import { expect, it } from "vitest";

import { allowedPressure, neededWall, stressAt } from "./logic";

const PSI = 0.0689475729;

it("agrees with the usual American example", () => {
  // 24 in, 0.375 in, 52,000 psi, class 1: 2 × 52,000 × 0.375 × 0.72 ÷ 24 = 1,170 psi.
  const pipe = {
    diameter: 609.6,
    wall: 9.525,
    allowance: 0,
    yield: 52 * 6.894757293,
    factor: 0.72,
    joint: 1,
  };
  const { design, atYield, testCap } = allowedPressure(pipe);
  expect(design / PSI).toBeCloseTo(1170, 2);
  expect(testCap / atYield).toBeCloseTo(0.95, 9);
  expect(neededWall(design, pipe).wall).toBeCloseTo(9.525, 6);
  expect(stressAt(design, pipe).percent).toBeCloseTo(72, 6);
});

it("takes the allowance off the wall and picks the next usual one", () => {
  const pipe = {
    diameter: 610,
    allowance: 1,
    yield: 450,
    factor: 0.72,
    joint: 1,
  };
  const { bare, wall, next } = neededWall(98, pipe);
  expect(wall - bare).toBeCloseTo(1, 9);
  expect(next).toBe(10.3);
  expect(allowedPressure({ ...pipe, wall }).design).toBeCloseTo(98, 6);
});
