import { describe, expect, it } from "vitest";

import { kinematic, referenceOils, roundToEven, viscosityIndex } from "./logic";
import { H, L } from "./table";

// The two worked examples of ISO 2909:2002, 6.2.5 and 6.3.5.
describe("viscosity index", () => {
  it("matches the example of procedure A", () => {
    const { procedure, l, h, exact, index } = viscosityIndex(73.3, 8.86);
    expect(procedure).toBe("A");
    expect(l).toBeCloseTo(119.94, 2);
    expect(h).toBeCloseTo(69.48, 2);
    expect(exact).toBeCloseTo(92.43, 1);
    expect(index).toBe(92);
  });

  it("matches the example of procedure B", () => {
    const { procedure, h, n, exact, index } = viscosityIndex(22.83, 5.05);
    expect(procedure).toBe("B");
    // The standard rounds H to 28.97; the exact middle is 28.975.
    expect(Math.abs(h - 28.97)).toBeLessThan(0.006);
    expect(n).toBeCloseTo(0.14708, 3);
    // That rounding moves the answer by 0.05 before it is made whole.
    expect(Math.abs(exact - 156.37)).toBeLessThan(0.06);
    expect(index).toBe(156);
  });

  it("finds every line of the table", () => {
    expect(L).toHaveLength(311);
    expect(H).toHaveLength(311);
    expect(referenceOils(2)).toEqual({ l: 7.994, h: 6.394 });
    for (const [at100, l, h] of [
      [8, 100, 59.6],
      [20, 493.2, 229.5],
      [20.2, 501.9, 233],
      [30, 1024, 421.7],
      [30.5, 1055, 432.4],
      [70, 4905, 1558],
    ]) {
      const read = referenceOils(at100);
      expect(read.l, String(at100)).toBeCloseTo(l, 6);
      expect(read.h, String(at100)).toBeCloseTo(h, 6);
    }
  });

  it("runs on smoothly into the equations", () => {
    const [table, equation] = [referenceOils(70), referenceOils(70.0001)];
    expect(Math.abs(equation.l / table.l - 1)).toBeLessThan(0.001);
    expect(Math.abs(equation.h / table.h - 1)).toBeLessThan(0.001);
  });

  it("gives 100 for the reference oil and goes below 0", () => {
    expect(viscosityIndex(59.6, 8).index).toBe(100);
    expect(viscosityIndex(120, 8).index).toBeLessThan(0);
  });

  it("rounds an exact half to the even number", () => {
    // The standard's own example: 115.5 is reported as 116.
    expect(roundToEven(115.5)).toBe(116);
    expect(roundToEven(114.5)).toBe(114);
    expect(roundToEven(114.6)).toBe(115);
  });

  it("multiplies the tube constant by the time", () => {
    expect(kinematic(0.1, 460)).toBeCloseTo(46, 9);
  });
});
