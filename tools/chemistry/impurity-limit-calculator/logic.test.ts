import { describe, expect, it } from "vitest";

import { DURATIONS, INTAKES, SOLVENTS } from "./limits";
import { dailyExposure, exposureToPpm, intakeToPpm, totalShare } from "./logic";

describe("nitrosamine limits", () => {
  it("matches EMA's example for 300 mg a day", () => {
    // EMA/409815/2020 Rev. 24, Q&A 10: NDEA 0.088 ppm, NDMA 0.32 ppm; 38 and 44 ppb are 12%, 50% and 62%.
    const ndea = intakeToPpm(26.5, 300);
    const ndma = intakeToPpm(96, 300);
    expect(ndea).toBeCloseTo(0.088, 3);
    expect(ndma).toBeCloseTo(0.32);
    const shares = [(100 * 0.038) / ndma, (100 * 0.044) / ndea];
    expect(shares.map(Math.round)).toEqual([12, 50]);
    expect(Math.round(totalShare(shares).all)).toBe(62);
  });

  it("leaves out shares below 10% only from the second total", () => {
    expect(totalShare([60, 9.9])).toEqual({ all: 69.9, counted: 60 });
  });

  it("gives ICH M7's daily intakes for short treatments", () => {
    const threshold = INTAKES.find(({ value }) => value === "four")!.intake!;
    // ICH M7(R2), table 2: 1.5, 10, 20 and 120 µg a day.
    const published = [1.5, 10, 20, 120];
    DURATIONS.forEach(({ factor }, index) =>
      expect((threshold * factor) / 1000 / published[index]).toBeCloseTo(1, 1),
    );
  });
});

describe("residual solvents", () => {
  it("matches both acetonitrile examples of ICH Q3C", () => {
    const drug = { grams: 0.3, ppm: 800 };
    const second = { grams: 3.8, ppm: 800 };
    const passes = dailyExposure([drug, { grams: 0.9, ppm: 400 }, second]);
    expect(passes.milligrams).toBeCloseTo(3.64);
    expect(passes.ppm).toBeCloseTo(728);
    const fails = dailyExposure([drug, { grams: 0.9, ppm: 2000 }, second]);
    expect(fails.milligrams).toBeCloseTo(5.08);
    expect(fails.ppm).toBeCloseTo(1016);
  });

  it("holds limits that agree with the exposures at 10 g a day", () => {
    for (const { name, exposure, ppm } of SOLVENTS)
      if (exposure) expect(exposureToPpm(exposure, 10), name).toBeCloseTo(ppm);
    expect(
      [1, 2, 3].map(
        (group) =>
          SOLVENTS.filter(({ solventClass }) => solventClass === group).length,
      ),
    ).toEqual([5, 31, 27]);
  });
});
