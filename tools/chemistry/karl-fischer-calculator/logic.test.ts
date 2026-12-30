import { describe, expect, it } from "vitest";

import { readSubstance } from "../_kit/substance";
import {
  chargeToWater,
  reagentTitre,
  WATER_STANDARDS,
  waterByCharge,
  waterByVolume,
} from "./logic";

describe("karl fischer", () => {
  it("works out the titre with sodium tartrate dihydrate", () => {
    // 0.1 g holds 15.66 mg of water; used up by 3.00 mL that is 5.22 mg/mL.
    expect(reagentTitre(0.1, 15.66, 3)).toBeCloseTo(5.22, 9);
  });

  it("uses the water in the formula of the tartrate", () => {
    const tartrate = WATER_STANDARDS.find(({ value }) => value === "tartrate")!;
    const share =
      (2 * readSubstance("H2O").mass!) / readSubstance("Na2C4H4O6·2H2O").mass!;
    expect(share * 100).toBeCloseTo(tartrate.percent, 2);
  });

  it("works out water by volume and by charge", () => {
    // 2 mL of a 5 mg/mL reagent for 10 g is 10 mg in 10 g, so 1,000 mg/kg.
    expect(waterByVolume(2, 5, 10)).toBeCloseTo(1000, 9);
    expect(waterByCharge(250, 5)).toBe(50);
  });

  it("turns charge into water with Faraday's constant", () => {
    // The usual figure is 10.71 coulombs for each milligram.
    expect(chargeToWater(10.71)).toBeCloseTo(1, 3);
  });
});
