import { describe, expect, it } from "vitest";

import { calculateMass } from "./logic";

describe("calculateMass", () => {
  it("gives the mass and shares that add up to 100%", () => {
    const { mass, shares, reagent } = calculateMass("CuSO4·5H2O");
    expect(mass).toBeCloseTo(249.68, 1);
    expect(reagent?.cas).toBe("7758-99-8");
    expect(shares?.map(({ symbol }) => symbol)).toEqual(["Cu", "S", "O", "H"]);
    expect(shares?.reduce((sum, { percent }) => sum + percent, 0)).toBeCloseTo(
      100,
      9,
    );
    // Copper is about a quarter of the crystals.
    expect(shares?.[0].percent).toBeCloseTo(25.45, 1);
  });

  it("knows common chemicals by name", () => {
    expect(calculateMass("caustic soda").mass).toBeCloseTo(39.997, 3);
    expect(calculateMass("KHP").mass).toBeCloseTo(204.22, 1);
  });

  it("names elements without a standard weight", () => {
    expect(calculateMass("TcO2").unstable).toEqual(["Technetium"]);
    expect(calculateMass("NaCl").unstable).toEqual([]);
  });

  it("explains unknown names and bad formulas", () => {
    expect(calculateMass("mystery powder").error).toContain("common chemicals");
    expect(calculateMass("Zz").error).toContain("no element");
    expect(calculateMass(" ")).toEqual({});
  });
});
