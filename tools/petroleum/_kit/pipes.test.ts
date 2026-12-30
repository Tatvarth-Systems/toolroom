import { describe, expect, it } from "vitest";

import { gasZ, standardDensity, standardVolume } from "./gas";
import { boreArea, hoopPressure, hoopStress, steelWeight } from "./pipes";
import { fromBase, toBase } from "./units";
import {
  waterCompressibility,
  waterDensity,
  waterExpansion,
  waterVolume,
} from "./water";

describe("water", () => {
  it("gives the check values of IAPWS-IF97", () => {
    // Table 5 of the release, at 300 K and 3 and 80 MPa, and at 500 K and 3 MPa.
    for (const [bar, celsius, volume] of [
      [30, 26.85, 0.00100215168],
      [800, 26.85, 0.000971180894],
      [30, 226.85, 0.001202418],
    ])
      expect(Math.abs(waterVolume(bar, celsius) / volume - 1)).toBeLessThan(
        1e-8,
      );
    expect(waterExpansion(30, 226.85)).toBeCloseTo(0.00164118128, 7);
    expect(waterCompressibility(30, 226.85)).toBeCloseTo(0.000112892188, 9);
  });

  it("is close to 1,000 kg/m³ and heaviest near 4 °C", () => {
    expect(waterDensity(1.01325, 4)).toBeCloseTo(999.97, 1);
    expect(waterExpansion(1.01325, 2)).toBeLessThan(0);
  });
});

describe("pipes", () => {
  it("weigh what ASME B36.10M lists", () => {
    for (const [diameter, wall, weight] of [
      [168.3, 7.11, 28.26],
      [219.1, 8.18, 42.55],
      [610, 9.53, 141.12],
      [323.8, 12.7, 97.44],
    ])
      expect(steelWeight(diameter, wall)).toBeCloseTo(weight, 1);
  });

  it("follow Barlow in both directions", () => {
    // 24 inch, 0.375 inch, X52: 2 × 52,000 × 0.375 ÷ 24 = 1,625 psi at yield.
    const stress = 52 * 6.894757;
    expect(hoopPressure(stress, 609.6, 9.525) / 0.0689475729).toBeCloseTo(
      1625,
      1,
    );
    expect(hoopStress(hoopPressure(300, 610, 9.5), 610, 9.5)).toBeCloseTo(
      300,
      9,
    );
    expect(boreArea(1000 + 20, 10)).toBeCloseTo(Math.PI / 4, 9);
  });
});

describe("natural gas", () => {
  it("has a Z close to methane's", () => {
    // Methane from CoolProp 7 on 2026-12-30.
    for (const [bar, celsius, z] of [
      [50, 25, 0.9175],
      [70, 30, 0.8958],
      [90, 20, 0.8524],
      [20, 40, 0.9718],
    ])
      expect(Math.abs(gasZ(bar, celsius, 0.554)! / z - 1)).toBeLessThan(0.02);
    expect(gasZ(1.01325, 15, 0.6)).toBeCloseTo(0.998, 2);
    expect(gasZ(50, -120, 0.6)).toBeUndefined();
  });

  it("is counted at 15 °C and 1.01325 bar", () => {
    expect(standardVolume(10, 1.01325, 15, 1)).toBeCloseTo(10, 9);
    expect(standardDensity(1)).toBeCloseTo(1.225, 3);
  });
});

it("units go there and back", () => {
  expect(toBase(50, "temperature", "us")).toBeCloseTo(10, 9);
  expect(fromBase(10, "temperature", "us")).toBeCloseTo(50, 9);
  expect(fromBase(1, "pressure", "us")).toBeCloseTo(14.5038, 4);
  expect(fromBase(98.0665, "pressure", "kgf")).toBeCloseTo(100, 9);
});
