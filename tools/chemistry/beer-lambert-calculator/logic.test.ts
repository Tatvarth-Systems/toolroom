import { describe, expect, it } from "vitest";

import {
  absorptivityFrom,
  adviseReading,
  concentrationFrom,
  percentToMolar,
  toAbsorbance,
  toTransmittance,
} from "./logic";

describe("beer-lambert", () => {
  it("matches published problems", () => {
    // 40% transmittance is 0.398; with 6000 L/(mol·cm) that is 6.63 × 10⁻⁵ M.
    expect(toAbsorbance(40)).toBeCloseTo(0.398, 3);
    expect(concentrationFrom(toAbsorbance(40), 6000, 1) * 1e5).toBeCloseTo(
      6.63,
      2,
    );
    // NADH at 340 nm: 0.311 is 5 × 10⁻⁵ M.
    expect(concentrationFrom(0.311, 6220, 1) * 1e5).toBeCloseTo(5, 6);
  });

  it("works backwards", () => {
    expect(absorptivityFrom(0.311, 5e-5, 1)).toBeCloseTo(6220, 6);
    expect(toTransmittance(1)).toBeCloseTo(10, 9);
    expect(toAbsorbance(toTransmittance(0.734))).toBeCloseTo(0.734, 9);
  });

  it("converts the absorbance of a 1% solution", () => {
    // 1 g in 100 mL is 10 g/L, so the two ways have to give the same absorbance.
    const mass = 151.16;
    const molar = percentToMolar(715, mass);
    expect(molar * (10 / mass)).toBeCloseTo(715, 9);
  });

  it("warns outside the range that reads well", () => {
    expect(adviseReading(2.5)).toBe("high");
    expect(adviseReading(0.01)).toBe("low");
    expect(adviseReading(0.6)).toBeUndefined();
  });
});
