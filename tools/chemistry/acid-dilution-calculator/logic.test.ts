import { describe, expect, it } from "vitest";

import { bottleMolarity, BOTTLES } from "../_kit/strengths";
import { readSubstance } from "../_kit/substance";
import { planAcid, type TargetUnit } from "./logic";

/** Plans a dilution from one of the usual bottles. */
const plan = (id: string, target: number, unit: TargetUnit, total: number) => {
  const bottle = BOTTLES.find(({ value }) => value === id)!;
  return planAcid({
    ...bottle,
    mass: readSubstance(bottle.formula).mass!,
    target,
    unit,
    total,
  });
};

describe("bottleMolarity", () => {
  // Published by OpenStax (appendix F) and George Mason University.
  it.each([
    [36, 1.18, "HCl", 11.6],
    [96, 1.84, "H2SO4", 18.0],
    [71, 1.42, "HNO3", 16.0],
    [85, 1.7, "H3PO4", 14.7],
    [70, 1.67, "HClO4", 11.65],
    [28, 0.9, "NH3", 14.8],
    [50, 1.53, "NaOH", 19.1],
    [99.7, 1.06, "CH3COOH", 17.5],
  ])("%i% at %f g/mL of %s", (percent, density, formula, expected) => {
    const mass = readSubstance(formula).mass!;
    expect(
      Math.abs(bottleMolarity(percent, density, mass) - expected),
    ).toBeLessThan(0.11);
  });
});

describe("planAcid", () => {
  it("makes 0.1 N acids", () => {
    expect(plan("hcl", 0.1, "N", 1000)?.volume).toBeCloseTo(8.35, 2);
    expect(plan("h2so4", 0.1, "N", 1000)?.volume).toBeCloseTo(2.72, 2);
    // Molar and normal are the same for HCl, but not for sulfuric acid.
    expect(plan("hcl", 0.1, "M", 1000)?.volume).toBeCloseTo(8.35, 2);
    expect(plan("h2so4", 0.1, "M", 1000)?.volume).toBeCloseTo(5.44, 2);
  });

  it("makes percent solutions", () => {
    const byVolume = plan("h2so4", 10, "wv", 1000)!;
    expect(byVolume.pure).toBeCloseTo(100, 9);
    expect(byVolume.volume).toBeCloseTo(55.46, 2);
    const byWeight = plan("naoh", 10, "ww", 1000)!;
    expect(byWeight.weight).toBeCloseTo(200, 9);
    expect(byWeight.water).toBeCloseTo(800, 9);
  });

  it("refuses a target above the bottle", () => {
    expect(plan("hcl", 13, "M", 1000)).toBeUndefined();
    expect(plan("hcl", 40, "ww", 1000)).toBeUndefined();
  });
});
