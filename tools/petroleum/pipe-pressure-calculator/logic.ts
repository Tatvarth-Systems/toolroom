import { hoopPressure, hoopStress, WALLS } from "../_kit/pipes";

/**
 * Design factors by location class: Table 1 of PNGRB's T4S regulations for natural gas pipelines
 * (text of July 2025, amended on 26 November 2026) and 49 CFR 192.111 agree on them. ASME B31.8 also has 0.80
 * for class 1, division 1. Liquid lines use 0.72 by PNGRB's T4S for petroleum products, except at some
 * crossings, and by 49 CFR 195.106. Checked on 2026-12-31.
 */
export const LINES = [
  { value: "1", label: "Gas, class 1 (0.72)", factor: 0.72, test: 1.25 },
  { value: "2", label: "Gas, class 2 (0.60)", factor: 0.6, test: 1.25 },
  { value: "3", label: "Gas, class 3 (0.50)", factor: 0.5, test: 1.5 },
  { value: "4", label: "Gas, class 4 (0.40)", factor: 0.4, test: 1.5 },
  { value: "liquid", label: "Oil or fuel (0.72)", factor: 0.72, test: 1.25 },
  { value: "own", label: "Other factor", factor: undefined, test: 1.25 },
] as const;

export type Pipe = {
  /** Outside diameter and nominal wall in mm. */
  diameter: number;
  wall: number;
  /** Wall kept in reserve for corrosion, in mm. */
  allowance: number;
  /** SMYS in MPa. */
  yield: number;
  factor: number;
  joint: number;
};

/** Finds the pressures in bar that a wall allows: by design, at yield, and at 95% of yield, the cap for tests. */
export const allowedPressure = ({
  diameter,
  wall,
  allowance,
  yield: strength,
  factor,
  joint,
}: Pipe) => {
  const net = wall - allowance;
  return {
    net,
    design: hoopPressure(strength * factor * joint, diameter, net),
    atYield: hoopPressure(strength, diameter, wall),
    testCap: hoopPressure(strength * 0.95, diameter, wall),
  };
};

/** Finds the wall in mm that a design pressure in bar needs, and the next usual one. */
export const neededWall = (
  bar: number,
  { diameter, allowance, yield: strength, factor, joint }: Omit<Pipe, "wall">,
) => {
  const bare = ((bar / 10) * diameter) / (2 * strength * factor * joint);
  const wall = bare + allowance;
  return { bare, wall, next: WALLS.find((one) => one >= wall - 0.005) };
};

/** Returns the hoop stress in MPa and as a share of the yield strength in percent. */
export const stressAt = (
  bar: number,
  {
    diameter,
    wall,
    yield: strength,
  }: Pick<Pipe, "diameter" | "wall" | "yield">,
) => {
  const stress = hoopStress(bar, diameter, wall);
  return { stress, percent: (stress / strength) * 100 };
};
