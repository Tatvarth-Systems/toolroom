import { describe, expect, it } from "vitest";

import { federalTax, topRate, type FilingStatus } from "../_kit/us";
import { content } from "./content";
import { calculatePaycheck, type PaycheckInput } from "./logic";

const example: PaycheckInput = {
  year: 2027,
  status: "single",
  periods: 26,
  gross: 2500,
  retirementPercent: 0,
  preTax: 0,
  afterTax: 0,
  twoJobs: false,
  children: 0,
  otherDependents: 0,
  extraDeductions: 0,
  extraWithholding: 0,
  statePercent: 0,
  localPercent: 0,
};

/** Writes cents the way the page does. */
const cents = (value: number) =>
  value.toLocaleString("en-US", { style: "currency", currency: "USD" });

describe("federalTax", () => {
  it("matches the amounts at each bracket edge in the IRS tables for 2027", () => {
    const edges: [FilingStatus, number, number][] = [
      ["single", 12_800, 1280],
      ["single", 52_025, 5987],
      ["single", 109_125, 18_549],
      ["single", 208_325, 42_357],
      ["single", 264_550, 60_349],
      ["single", 661_375, 199_237.75],
      ["joint", 104_050, 11_974],
      ["joint", 218_250, 37_098],
      ["joint", 416_650, 84_714],
      ["joint", 529_100, 120_698],
      ["joint", 793_650, 213_290.5],
      ["head", 69_650, 7993],
      ["head", 109_100, 16_672],
      ["head", 208_300, 40_480],
      ["head", 264_550, 58_480],
      ["head", 661_350, 197_360],
    ];
    for (const [status, income, tax] of edges)
      expect(federalTax(income, 2027, status)).toBeCloseTo(tax, 6);
  });

  it("matches the IRS tables for 2026", () => {
    expect(federalTax(640_600, 2026, "single")).toBeCloseTo(192_979.25, 6);
    expect(federalTax(768_700, 2026, "joint")).toBeCloseTo(206_583.5, 6);
    expect(federalTax(640_600, 2026, "head")).toBeCloseTo(191_171, 6);
  });

  it("taxes nothing below zero and 37% above the last bracket", () => {
    expect(federalTax(-5, 2027, "single")).toBe(0);
    expect(
      federalTax(661_475, 2027, "single") - federalTax(661_375, 2027, "single"),
    ).toBeCloseTo(37, 6);
    expect(topRate(0, 2027, "single")).toBe(0);
    expect(topRate(12_799, 2027, "single")).toBe(10);
    expect(topRate(12_800, 2027, "single")).toBe(12);
    expect(topRate(1e7, 2027, "single")).toBe(37);
  });
});

describe("calculatePaycheck", () => {
  it("follows Worksheet 1A of Publication 15-T", () => {
    // $65,000 − $8,600 = $56,400 is in the 12% row that starts at $20,800 with $1,280.
    const byTable = (1280 + (56_400 - 20_800) * 0.12) / 26;
    expect(calculatePaycheck(example).paycheck.federal).toBeCloseTo(byTable, 6);
  });

  it("follows the table for the Step 2 checkbox", () => {
    // $65,000 falls in the 22% row that starts at $34,313 (rounded) with $2,993.50.
    const byTable =
      (2993.5 + (62_863 - 34_313) * 0.22 + (65_000 - 62_863) * 0.24) / 26;
    expect(
      calculatePaycheck({ ...example, twoJobs: true }).paycheck.federal,
    ).toBeCloseTo(byTable, 1);
  });

  it("matches the example and the table in the text", () => {
    const { paycheck } = calculatePaycheck(example);
    expect(cents(paycheck.federal)).toBe("$213.54");
    expect(cents(paycheck.socialSecurity)).toBe("$155.00");
    expect(cents(paycheck.medicare)).toBe("$36.25");
    for (const [salary, single, joint] of content.sections[0].table!.rows) {
      const gross = Number(salary.replace(/[$,]/g, "")) / 26;
      expect(cents(calculatePaycheck({ ...example, gross }).paycheck.net)).toBe(
        single,
      );
      expect(
        cents(
          calculatePaycheck({ ...example, gross, status: "joint" }).paycheck
            .net,
        ),
      ).toBe(joint);
    }
  });

  it("takes a 401(k) off income tax only, and health cover off payroll taxes too", () => {
    const saver = calculatePaycheck({ ...example, retirementPercent: 5 });
    expect(cents(saver.paycheck.net)).toBe("$1,985.21");
    expect(saver.paycheck.socialSecurity).toBe(155);
    const insured = calculatePaycheck({ ...example, preTax: 125 });
    expect(insured.paycheck.socialSecurity).toBeCloseTo(147.25, 6);
    expect(insured.paycheck.net).toBeGreaterThan(saver.paycheck.net);
  });

  it("never lets credits push the tax below zero, and adds extra withholding", () => {
    const parent = calculatePaycheck({ ...example, children: 1 });
    expect(
      calculatePaycheck(example).paycheck.federal - parent.paycheck.federal,
    ).toBeCloseTo(2300 / 26, 6);
    const many = calculatePaycheck({
      ...example,
      children: 5,
      extraWithholding: 10,
    });
    expect(many.paycheck.federal).toBe(10);
  });

  it("stops Social Security at the limit and adds the extra Medicare tax", () => {
    const high = calculatePaycheck({ ...example, gross: 250_000 / 26 });
    expect(high.yearly.socialSecurity).toBeCloseTo(192_300 * 0.062, 6);
    expect(high.yearly.medicare).toBeCloseTo(250_000 * 0.0145 + 450, 6);
    expect(high.socialSecurityEndsOn).toBe(20);
    expect(calculatePaycheck(example).socialSecurityEndsOn).toBeUndefined();
  });

  it("adds up", () => {
    const { paycheck: pay } = calculatePaycheck({
      ...example,
      statePercent: 4,
      localPercent: 1.4,
      afterTax: 20,
      retirementPercent: 6,
      preTax: 90,
    });
    const { gross, net, ...taken } = pay;
    expect(
      net + Object.values(taken).reduce((sum, value) => sum + value, 0),
    ).toBeCloseTo(gross, 6);
  });
});
