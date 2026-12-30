import { describe, expect, it } from "vitest";

import { readSubstance } from "../_kit/substance";
import { massToWeigh, strengthOf, volumeFor } from "./logic";

describe("molarity", () => {
  it("gives the grams for common solutions", () => {
    // 1 L of 1 M sodium chloride takes 58.44 g, 250 mL of 0.1 M KHP takes 5.105 g.
    expect(massToWeigh(1, 1, readSubstance("NaCl").mass!)).toBeCloseTo(
      58.44,
      2,
    );
    expect(massToWeigh(0.1, 0.25, readSubstance("KHP").mass!)).toBeCloseTo(
      5.105,
      2,
    );
  });

  it("weighs more when the material isn't pure", () => {
    expect(massToWeigh(1, 1, 40, 98)).toBeCloseTo(40.816, 3);
  });

  it("works in every direction", () => {
    const grams = massToWeigh(0.25, 0.5, 120, 95);
    expect(strengthOf(grams, 0.5, 120, 95)).toBeCloseTo(0.25, 9);
    expect(volumeFor(grams, 0.25, 120, 95)).toBeCloseTo(0.5, 9);
  });
});

describe("readSubstance", () => {
  it("takes a formula, a name or a molar mass", () => {
    expect(readSubstance("blue vitriol").hint).toContain("CuSO₄·5H₂O");
    expect(readSubstance("blue vitriol").name).toBe(
      "copper(II) sulfate pentahydrate",
    );
    expect(readSubstance("204.22")).toMatchObject({ mass: 204.22 });
    expect(readSubstance("0").error).toBeTruthy();
    expect(readSubstance("2NaCl").mass).toBeCloseTo(58.44, 2);
    expect(readSubstance("").error).toBeUndefined();
  });
});
