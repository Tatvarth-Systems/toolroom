import { describe, expect, it } from "vitest";

import { INCOME_TAX, pence, pounds, sumTax, taxByBand } from "../_kit/uk";
import { content } from "./content";
import {
  allowanceFor,
  calculateTakeHome,
  LOAN_THRESHOLDS,
  type LoanPlan,
  type TakeHomeInput,
} from "./logic";

const example: TakeHomeInput = {
  salary: 35_000,
  region: "england",
  pensionPercent: 0,
  pensionMethod: "beforeTax",
  postgraduate: false,
  overPensionAge: false,
};

/** Works out the example with some answers changed. */
const work = (patch: Partial<TakeHomeInput> = {}) =>
  calculateTakeHome({ ...example, ...patch });

/** Reads an amount such as "£35,000". */
const read = (text: string) => Number(text.replace(/[£,]/g, ""));

describe("taxByBand", () => {
  it("fills each band before the next one", () => {
    const { england, scotland } = INCOME_TAX;
    expect(taxByBand(0, england)).toEqual([]);
    expect(taxByBand(37_700, england)).toHaveLength(1);
    expect(taxByBand(37_701, england)).toHaveLength(2);
    expect(sumTax(taxByBand(125_140, england))).toBeCloseTo(42_516, 6);
    expect(sumTax(taxByBand(125_240, england))).toBeCloseTo(42_561, 6);
    // 19% of 3,967, 20% of 12,989, 21% of 14,136, 42% of 31,338 and 45% of 62,710.
    expect(sumTax(taxByBand(125_140, scotland))).toBeCloseTo(
      753.73 + 2597.8 + 2968.56 + 13_161.96 + 28_219.5,
      2,
    );
  });
});

describe("allowanceFor", () => {
  it("shrinks by £1 for every £2 above £100,000", () => {
    expect(allowanceFor(100_000)).toBe(12_570);
    expect(allowanceFor(110_000)).toBe(7570);
    expect(allowanceFor(125_140)).toBe(0);
    expect(allowanceFor(200_000)).toBe(0);
  });
});

describe("calculateTakeHome", () => {
  it("matches the example and the table in the text", () => {
    const result = work();
    expect(result.tax).toBeCloseTo(4486, 6);
    expect(result.insurance).toBeCloseTo(1794.4, 6);
    expect(result.net).toBeCloseTo(28_719.6, 6);
    for (const [salary, england, scotland] of content.sections[0].table!.rows) {
      expect(pence(work({ salary: read(salary) }).net / 12)).toBe(england);
      expect(
        pence(work({ salary: read(salary), region: "scotland" }).net / 12),
      ).toBe(scotland);
    }
  });

  it("taxes Wales like England", () => {
    expect(work({ region: "wales" }).net).toBe(work().net);
  });

  it("finds the salary where Scotland starts to cost more", () => {
    /** Says how much more is left in Scotland. */
    const gain = (salary: number) =>
      work({ salary, region: "scotland" }).net - work({ salary }).net;
    expect(gain(33_400)).toBeGreaterThan(0);
    expect(gain(33_600)).toBeLessThan(0);
  });

  it("takes pensions the three ways the text describes", () => {
    const { net } = work();
    /** Says what a 5% contribution costs in take-home pay. */
    const cost = (pensionMethod: TakeHomeInput["pensionMethod"]) =>
      net - work({ pensionPercent: 5, pensionMethod }).net;
    expect(cost("beforeTax")).toBeCloseTo(1400, 6);
    expect(cost("relief")).toBeCloseTo(1400, 6);
    expect(cost("sacrifice")).toBeCloseTo(1260, 6);
    const relief = work({ pensionPercent: 5, pensionMethod: "relief" });
    expect(relief.pension + relief.relief).toBeCloseTo(1750, 6);
  });

  it("matches the repayment examples on GOV.UK and the table", () => {
    expect(work({ salary: 33_000, loan: "plan1" }).loan).toBe(45 * 12);
    expect(work({ salary: 36_000, loan: "plan4" }).loan).toBe(16 * 12);
    expect(work({ salary: 38_400, loan: "plan1" }).loan).toBe(86 * 12);
    expect(
      work({ salary: 30_000, loan: "plan2", postgraduate: true }).loan,
    ).toBe((45 + 4) * 12);
    const { rows } = content.sections[3].table!;
    for (const [name, threshold, monthly] of rows) {
      const loan = name.toLowerCase().replace(" ", "") as LoanPlan;
      expect(pounds(LOAN_THRESHOLDS[loan])).toBe(threshold);
      expect(pounds(work({ loan }).loan / 12)).toBe(monthly);
    }
  });

  it("shows how little is left of pay above £100,000", () => {
    expect(work({ salary: 105_000 }).onNext).toBeCloseTo(62, 6);
    expect(work({ salary: 105_000, region: "scotland" }).onNext).toBeCloseTo(
      69.5,
      6,
    );
  });

  it("leaves out National Insurance after State Pension age", () => {
    expect(work({ overPensionAge: true }).insurance).toBe(0);
    expect(work({ salary: 12_000 }).net).toBe(12_000);
  });
});
