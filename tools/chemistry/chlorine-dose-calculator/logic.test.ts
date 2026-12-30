import { describe, expect, it } from "vitest";

import {
  boxLitres,
  chlorineNeeded,
  JOBS,
  productNeeded,
  roundLitres,
} from "./logic";

describe("chlorine dose", () => {
  it("matches Maine's drinking water program: 5,000 gallons at 100 ppm", () => {
    const litres = 5000 * 3.785411784;
    const chlorine = chlorineNeeded(litres, 100);
    /** Turns millilitres into US gallons. */
    const gallons = (millilitres: number) => millilitres / 3785.411784;
    expect(gallons(productNeeded(chlorine, 6))).toBeCloseTo(8.33, 2);
    expect(gallons(productNeeded(chlorine, 12))).toBeCloseTo(4.17, 2);
    // Their pounds of 65% granules, with 453.6 g in each.
    expect(productNeeded(chlorine, 65) / 453.59237).toBeCloseTo(6.4, 1);
  });

  it("gives 5 g of bleaching powder for 1,000 litres, as India's Swajal guide", () => {
    expect(productNeeded(chlorineNeeded(1000, JOBS[0].dose), 30)).toBeCloseTo(
      5,
      9,
    );
  });

  it("starts tanks inside the range of WHO's 80 g of granules", () => {
    expect(JOBS[1].dose).toBeGreaterThanOrEqual(80 * 0.6);
    expect(JOBS[1].dose).toBeLessThanOrEqual(80 * 0.8);
  });

  it("measures tanks", () => {
    expect(boxLitres(2, 1.5, 1)).toBeCloseTo(3000, 9);
    expect(roundLitres(1.13, 1)).toBeCloseTo(1002.9, 1);
  });
});
