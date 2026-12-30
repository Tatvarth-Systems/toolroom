import { describe, expect, it } from "vitest";

import { content } from "./content";
import { calculateRedundancy, type RedundancyInput } from "./logic";

const example: RedundancyInput = {
  age: 45,
  years: 10,
  weeklyPay: 600,
  northernIreland: false,
  limitYear: "2026",
};

/** Works out the example with some answers changed. */
const work = (patch: Partial<RedundancyInput> = {}) =>
  calculateRedundancy({ ...example, ...patch });

describe("calculateRedundancy", () => {
  // The table holds results read from GOV.UK's own calculator on 29 December 2026.
  it("matches GOV.UK's calculator", () => {
    for (const row of content.sections[0].table!.rows) {
      const [age, years, weeklyPay, pay] = row.map((text) =>
        Number(text.replace(/[£,]/g, "")),
      );
      expect(work({ age, years, weeklyPay }).statutory).toBe(pay);
    }
    const long = { age: 50, years: 20, weeklyPay: 760 };
    expect(work(long).statutory).toBe(18_399.5);
    expect(work({ ...long, northernIreland: true }).statutory).toBe(18_620);
    const earlier = { weeklyPay: 900, limitYear: "2025" } as const;
    expect(work(earlier).statutory).toBe(8628);
    expect(work({ ...earlier, northernIreland: true }).statutory).toBe(8988);
    expect(
      work({ age: 63, years: 25, weeklyPay: 900, northernIreland: true })
        .statutory,
    ).toBe(23_490);
  });

  it("splits the years by age", () => {
    const { older, middle, younger, weeks } = work();
    expect([older, middle, younger, weeks]).toEqual([4, 6, 0, 12]);
  });

  it("needs two years, but gives notice before that", () => {
    const result = work({ years: 1, offer: 500 });
    expect(result.eligible).toBe(false);
    expect(result.statutory).toBe(0);
    expect(result.noticeWeeks).toBe(1);
    expect(result.redundancy).toBe(500);
    expect(work({ years: 2 }).eligible).toBe(true);
    expect(work({ years: 30, age: 60 }).noticeWeeks).toBe(12);
  });

  it("taxes only what is above £30,000", () => {
    expect(work().taxed).toBe(0);
    expect(work({ offer: 42_000 }).taxed).toBe(12_000);
    expect(work({ offer: 100 }).redundancy).toBe(7200);
  });
});
