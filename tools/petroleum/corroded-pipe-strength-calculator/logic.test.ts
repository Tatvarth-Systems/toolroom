import { describe, expect, it } from "vitest";

import { corrodedStrength, longestAllowed } from "./logic";

const PSI = 0.0689475729;

/** Runs a case of the manual, in inches and psi. */
const run = (
  diameter: number,
  wall: number,
  strength: number,
  factor: number,
  depth: number,
  length: number,
) => {
  const defect = {
    diameter: diameter * 25.4,
    wall: wall * 25.4,
    yield: (strength * PSI) / 10,
    factor,
    depth: depth * 25.4,
    length: length * 25.4,
  };
  const result = corrodedStrength(defect);
  return {
    ...result,
    design: result.design / PSI,
    original: result.original / PSI,
    modified: result.modified / PSI,
    longest: longestAllowed(defect)! / 25.4,
  };
};

describe("the printed examples of ASME B31G-1991, appendix A", () => {
  it.each([
    [1, [30, 0.438, 52000, 0.72, 0.1, 7.5], 1.848, 1093, 1093],
    [2, [20, 0.25, 35000, 0.5, 0.18, 10], 3.993, 438, 284],
    [3, [24, 0.432, 52000, 0.72, 0.13, 30], 8.32, 1348, 1037],
    [4, [24, 0.432, 52000, 0.72, 0.3, 30], 8.32, 1348, 453],
    [5, [24, 0.281, 52000, 0.72, 0.08, 15], 5.158, 877, 690],
    [6, [36, 0.5, 52000, 0.72, 0.41, 100], 21.048, 1040, 206],
  ] as const)("example %i", (_, input, a, design, pressure) => {
    const [diameter, wall, strength, factor, depth, length] = input;
    const result = run(diameter, wall, strength, factor, depth, length);
    expect(Math.abs(result.a - a)).toBeLessThan(0.002);
    expect(Math.abs(result.design - design)).toBeLessThan(1);
    expect(Math.abs(result.original - pressure)).toBeLessThan(1);
  });

  it("needs a lower pressure only beyond the longest corrosion of part 2", () => {
    for (const depth of [0.09, 0.13, 0.2, 0.3]) {
      const { longest } = run(24, 0.432, 52000, 0.72, depth, 1);
      const [at, beyond] = [longest * 0.98, longest * 1.1].map((length) =>
        run(24, 0.432, 52000, 0.72, depth, length),
      );
      expect(at.original).toBeCloseTo(at.design, 6);
      expect(beyond.original).toBeLessThan(beyond.design);
    }
  });

  it("sorts by depth", () => {
    expect(run(36, 0.5, 52000, 0.72, 0.41, 100).verdict).toBe("deep");
    const shallow = run(12.625, 0.5, 35000, 0.4, 0.035, 3);
    expect(shallow.verdict).toBe("shallow");
    expect(shallow.original).toBeCloseTo(shallow.design, 6);
  });
});

it("the modified method joins up at its two bulging factors and is less strict on long pits", () => {
  const result = run(24, 0.432, 52000, 0.72, 0.13, 30);
  expect(result.modified).toBeGreaterThan(result.original);
  const pipe = { diameter: 610, wall: 9.5, yield: 450, factor: 0.72, depth: 4 };
  const edge = Math.sqrt(50 * 610 * 9.5);
  const [before, after] = [edge - 0.01, edge + 0.01].map(
    (length) => corrodedStrength({ ...pipe, length }).bulge,
  );
  expect(Math.abs(before - after)).toBeLessThan(0.02);
});
