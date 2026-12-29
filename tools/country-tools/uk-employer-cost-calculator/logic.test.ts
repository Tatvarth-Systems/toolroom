import { describe, expect, it } from "vitest";

import { pence, pounds } from "../_kit/uk";
import { content } from "./content";
import { calculateEmployerCost, type EmployerCostInput } from "./logic";

const example: EmployerCostInput = {
  salary: 30_000,
  staff: 1,
  reducedInsurance: false,
  pensionPercent: 3,
  pensionOnAllPay: false,
  allowance: 0,
  levy: false,
  other: 0,
  hoursPerWeek: 37.5,
  holidayDays: 28,
};

/** Works out the example with some answers changed. */
const work = (patch: Partial<EmployerCostInput> = {}) =>
  calculateEmployerCost({ ...example, ...patch });

describe("calculateEmployerCost", () => {
  it("matches the table in the text", () => {
    for (const [text, ...amounts] of content.sections[0].table!.rows) {
      const salary = Number(text.replace(/[£,]/g, ""));
      const { insurance, pension, total } = work({ salary });
      expect([insurance, pension, total].map(pounds)).toEqual(amounts);
    }
  });

  it("matches the figures in the text", () => {
    const result = work();
    expect(result.onTop).toBeCloseTo(14.9, 1);
    expect(pence(result.perHour!)).toBe("£19.81");
    expect(pence(result.hourlyPay!)).toBe("£15.38");
    expect(work({ salary: 30_100 }).total - result.total).toBeCloseTo(118, 6);
  });

  it("uses the allowance up to the National Insurance due", () => {
    expect(pounds(work({ allowance: 10_500 }).total)).toBe("£30,713");
    const three = work({ allowance: 10_500, staff: 3 });
    expect(three.insurance).toBe(11_250);
    expect(three.insurance - three.allowanceUsed).toBe(750);
  });

  it("charges nothing up to £50,270 for young staff, apprentices and veterans", () => {
    expect(work({ reducedInsurance: true }).insurance).toBe(0);
    expect(
      work({ reducedInsurance: true, salary: 60_270 }).insurance,
    ).toBeCloseTo(1500, 6);
  });

  it("counts pension on the band or on all pay", () => {
    expect(work({ salary: 5000 }).pension).toBe(0);
    expect(work({ salary: 90_000 }).pension).toBeCloseTo(1320.9, 6);
    expect(work({ pensionOnAllPay: true }).pension).toBe(900);
  });

  it("adds the levy and other costs, and skips the hour without hours", () => {
    const { levy, other, perHour, hourlyPay } = work({
      levy: true,
      other: 1200,
      staff: 2,
      hoursPerWeek: 0,
    });
    expect([levy, other]).toEqual([300, 2400]);
    expect(perHour).toBeUndefined();
    expect(hourlyPay).toBeUndefined();
  });
});
