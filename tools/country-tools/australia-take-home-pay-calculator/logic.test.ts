import { describe, expect, it } from "vitest";

import { aud, audCents, AUSTRALIA } from "../_kit/australia";
import { content } from "./content";
import {
  calculateTakeHome,
  loanRepayment,
  lowIncomeOffset,
  splitPackage,
  type TakeHomeInput,
} from "./logic";

const example: TakeHomeInput = {
  salary: 90_000,
  superIncluded: false,
  residency: "resident",
  loan: false,
  sacrifice: 0,
  hospitalCover: true,
};

/** Works out the example with some answers changed. */
const work = (patch: Partial<TakeHomeInput> = {}) =>
  calculateTakeHome({ ...example, ...patch });

const text = content.sections.flatMap((item) => item.paragraphs).join(" ");

describe("Australian take-home pay", () => {
  it("matches the tax office's base amounts for residents", () => {
    expect(work({ salary: 18_200 }).tax).toBe(0);
    expect(work({ salary: 45_000 }).tax).toBeCloseTo(4020, 6);
    expect(work({ salary: 135_000 }).tax).toBeCloseTo(31_020, 6);
    expect(work({ salary: 190_000 }).tax).toBeCloseTo(51_370, 6);
    expect(work({ salary: 200_000 }).tax).toBeCloseTo(55_870, 6);
  });

  it("taxes foreign residents and backpackers from the first dollar", () => {
    expect(work({ salary: 135_000, residency: "foreign" }).tax).toBeCloseTo(
      40_500,
      6,
    );
    expect(work({ salary: 35_000, residency: "holiday" }).tax).toBeCloseTo(
      5250,
      6,
    );
    expect(work({ salary: 135_000, residency: "holiday" }).tax).toBeCloseTo(
      33_750,
      6,
    );
    const foreign = work({ residency: "foreign", hospitalCover: false });
    expect(foreign.medicare + foreign.offset + foreign.surcharge).toBe(0);
  });

  it("agrees with the examples and the table in the text", () => {
    const result = work();
    for (const figure of [
      aud(result.tax),
      aud(result.net),
      audCents(result.net / 26),
      aud(work({ loan: true }).loan),
    ])
      expect(text).toContain(figure);
    for (const [salary, plain, loan] of content.sections[0].table!.rows) {
      const pay = Number(salary.replace(/[$,]/g, ""));
      expect(audCents(work({ salary: pay }).net / 26)).toBe(plain);
      expect(audCents(work({ salary: pay, loan: true }).net / 26)).toBe(loan);
    }
  });

  it("splits a package into pay and super", () => {
    const { base, employerSuper } = splitPackage(100_000);
    expect(text).toContain(aud(base));
    expect(text).toContain(aud(employerSuper));
    const gap =
      work({ salary: 100_000 }).net -
      work({ salary: 100_000, superIncluded: true }).net;
    expect(aud(gap / 26)).toBe("$280");
    // Above the limit, super stays at 12% of $270,830.
    expect(splitPackage(400_000).employerSuper).toBeCloseTo(32_499.6, 6);
    expect(work({ salary: 400_000 }).employerSuper).toBeCloseTo(32_499.6, 6);
  });

  it("follows the steps for study loans", () => {
    expect(loanRepayment(69_528)).toBe(0);
    expect(loanRepayment(129_717)).toBeCloseTo(9028.35, 6);
    expect(loanRepayment(186_051)).toBeCloseTo(18_605.1, 6);
    expect(loanRepayment(186_050)).toBeCloseTo(18_604.96, 2);
    expect(work({ loan: true, sacrifice: 10_000 }).loan).toBe(
      work({ loan: true }).loan,
    );
  });

  it("brings the Medicare levy in step by step", () => {
    expect(work({ salary: AUSTRALIA.medicareFrom }).medicare).toBe(0);
    expect(work({ salary: 30_011 }).medicare).toBeCloseTo(200, 6);
    expect(work({ salary: 35_013 }).medicare).toBeCloseTo(700.2, 6);
    expect(work({ salary: 40_000 }).medicare).toBe(800);
  });

  it("fades out the low income offset", () => {
    expect(
      [30_000, 37_500, 45_000, 50_000, 66_667].map(lowIncomeOffset),
    ).toEqual([700, 700, 325, 250, 0]);
    expect(work({ salary: 19_000 }).offset).toBeCloseTo(120, 6);
  });

  it("charges the surcharge above $105,000 without cover", () => {
    /** Works out the surcharge for a salary. */
    const surcharge = (salary: number) =>
      work({ salary, hospitalCover: false }).surcharge;
    expect(surcharge(105_000)).toBe(0);
    // The tax office's own example.
    expect(surcharge(117_000)).toBeCloseTo(1170, 6);
    expect(surcharge(123_001)).toBeCloseTo(1537.51, 2);
    expect(surcharge(164_001)).toBeCloseTo(2460.02, 1);
    expect(work({ salary: 117_000 }).surcharge).toBe(0);
  });
});
