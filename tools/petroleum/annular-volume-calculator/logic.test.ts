import { expect, it } from "vitest";

import { fromBase } from "../_kit/units";
import { triplexOutput, wellProblem, wellVolumes, type Well } from "./logic";

/** Turns m³ into barrels. */
const barrels = (value: number) => fromBase(value, "volume", "us");

const FOOT = 0.3048;

// The worked example of Lapeyrouse, Formulas and Calculations, on volumes and strokes.
const WELL: Well = {
  depth: 10_000 * FOOT,
  hole: 12.25,
  washout: 0,
  shoe: 4500 * FOOT,
  casing: 12.615,
  pipeOutside: 5,
  pipeInside: 4.276,
  collarLength: 600 * FOOT,
  collarOutside: 8,
  collarInside: 3,
};

it("agrees with the printed well", () => {
  const { sections, annulus, string } = wellVolumes(WELL);
  expect(sections.map(({ name }) => name)).toEqual([
    "Drill pipe in casing",
    "Drill pipe in open hole",
    "Collars in open hole",
  ]);
  const printed = [586.38, 595.3, 50.16];
  sections.forEach(({ volume }, index) =>
    expect(Math.abs(barrels(volume) - printed[index])).toBeLessThan(0.1),
  );
  expect(Math.abs(barrels(annulus) - 1231.84)).toBeLessThan(0.2);
  expect(Math.abs(barrels(string) - 172.18)).toBeLessThan(0.1);
});

it("agrees with the printed pump and strokes", () => {
  const output = barrels(triplexOutput(7, 12, 95));
  expect(output).toBeCloseTo(0.13574, 3);
  const strokes = barrels(wellVolumes(WELL).annulus) / output;
  expect(Math.abs(strokes / 9058 - 1)).toBeLessThan(0.004);
});

it("handles collars above the shoe, no casing and wash-out", () => {
  const cased = wellVolumes({ ...WELL, depth: 1400, shoe: 1300 });
  expect(cased.sections.map(({ name }) => name)).toEqual([
    "Drill pipe in casing",
    "Collars in casing",
    "Collars in open hole",
  ]);
  const open = wellVolumes({ ...WELL, shoe: 0 });
  expect(open.sections).toHaveLength(2);
  expect(wellVolumes({ ...WELL, shoe: 0, washout: 10 }).annulus).toBeCloseTo(
    open.annulus * 1.1,
    9,
  );
  expect(wellVolumes({ ...WELL, shoe: 9999 }).sections).toHaveLength(2);
});

it("says what doesn't fit", () => {
  expect(wellProblem(WELL)).toBeUndefined();
  expect(wellProblem({ ...WELL, collarOutside: 13 })).toMatch(/hole/);
  expect(wellProblem({ ...WELL, pipeInside: 5 })).toMatch(/bore/);
  expect(wellProblem({ ...WELL, collarLength: 1e5 })).toMatch(/longer/);
});
