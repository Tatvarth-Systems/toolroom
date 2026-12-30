import { describe, expect, it } from "vitest";

import { readSubstance } from "../_kit/substance";
import {
  acidValue,
  causticPerTonne,
  FATTY_ACIDS,
  toAcidValue,
  toFreeFattyAcid,
} from "./logic";

const [oleic, palmitic, lauric, ricinoleic] = FATTY_ACIDS;

describe("acid value", () => {
  it("follows 56.1 × V × N ÷ W", () => {
    expect(acidValue(1.2, 0.1, 2)).toBeCloseTo(3.366, 9);
  });

  it("gives the free fatty acid that the method's own formula gives", () => {
    // IS 548 writes it as 28.2 × V × N ÷ W, without the acid value in between.
    const value = acidValue(1.2, 0.1, 2);
    expect(toFreeFattyAcid(value, oleic.factor)).toBeCloseTo(
      (28.2 * 1.2 * 0.1) / 2,
      9,
    );
  });

  it("matches the AOCS factor of 1.99 for oleic acid", () => {
    expect(toAcidValue(1, oleic.factor)).toBeCloseTo(1.99, 2);
  });

  it("uses the molar masses of the acids", () => {
    const formulas = [
      [oleic, "C18H34O2"],
      [palmitic, "C16H32O2"],
      [lauric, "C12H24O2"],
      [ricinoleic, "C18H34O3"],
    ] as const;
    for (const [{ factor, label }, formula] of formulas)
      expect(
        Math.abs(readSubstance(formula).mass! / 10 - factor),
        label,
      ).toBeLessThan(0.06);
  });

  it("works out the caustic soda for a tonne", () => {
    // 1% of oleic acid is 10 kg, or 35.46 mol of 282 g; that needs 1.418 kg of NaOH.
    expect(causticPerTonne(toAcidValue(1, oleic.factor))).toBeCloseTo(1.418, 3);
  });
});
