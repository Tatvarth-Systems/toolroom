import { describe, expect, it } from "vitest";

import { sumTax, taxByBand } from "../_kit/bands";
import {
  cad,
  cadCents,
  FEDERAL_BANDS,
  PROVINCES,
  type ProvinceCode,
} from "../_kit/canada";
import { content } from "./content";
import {
  calculateTakeHome,
  compareProvinces,
  federalBasic,
  healthPremium,
  takenFromNext,
  type TakeHomeInput,
} from "./logic";

const example: TakeHomeInput = {
  salary: 70_000,
  province: "ON",
  savingsPercent: 0,
  noCpp: false,
  noEi: false,
};

/** Works out the example with some answers changed. */
const work = (patch: Partial<TakeHomeInput> = {}) =>
  calculateTakeHome({ ...example, ...patch });

const text = content.sections.flatMap((item) => item.paragraphs).join(" ");

/** The constants K and KP that the CRA prints next to its rates, in whole dollars. */
const CONSTANTS: Record<ProvinceCode, readonly number[]> = {
  AB: [1248, 4395, 6283, 8801, 12_577],
  BC: [1058, 3878, 5948, 9332, 13_331, 23_156],
  MB: [917, 5567],
  NB: [2470, 4618, 11_579],
  NL: [2677, 3877, 7173, 11_787, 14_734, 17_681, 23_576],
  NS: [1976, 3080, 3917, 9608],
  NT: [1468, 5384, 8655],
  NU: [1718, 4008, 8662],
  ON: [2256, 4468, 5968, 8168],
  PE: [1347, 3407, 4497, 6464, 8464],
  SK: [1119, 4316],
  YT: [1561, 3843, 7380, 18_380],
};

describe("Canadian tax bands", () => {
  it("agree with the CRA's constants at every step", () => {
    for (const [bands, constants] of [
      [FEDERAL_BANDS, [3903, 10_508, 16_092, 26_701]] as const,
      ...Object.entries(CONSTANTS).map(
        ([code, list]) =>
          [PROVINCES[code as ProvinceCode].bands, list] as const,
      ),
    ]) {
      expect(bands).toHaveLength(constants.length + 1);
      constants.forEach((constant, index) => {
        const { rate } = bands[index + 1];
        const income = bands[index].upTo + 1000;
        const byFormula = (income * rate) / 100 - constant;
        expect(
          Math.abs(sumTax(taxByBand(income, bands)) - byFormula),
        ).toBeLessThan(1);
      });
    }
  });

  it("shrink the basic amount for high incomes", () => {
    expect(federalBasic(100_000)).toBe(16_879);
    expect(federalBasic(186_157)).toBe(16_879);
    expect(federalBasic(265_203)).toBeCloseTo(15_214, 6);
    expect(federalBasic(500_000)).toBeCloseTo(15_214, 6);
  });

  it("follow the steps of the Ontario Health Premium", () => {
    expect(
      [
        20_000, 21_000, 25_000, 36_000, 38_500, 48_000, 48_600, 72_000, 72_600,
        200_000, 200_600,
      ].map((income) => Math.round(healthPremium(income))),
    ).toEqual([0, 60, 300, 300, 450, 450, 600, 600, 750, 750, 900]);
  });
});

describe("Canadian take-home pay", () => {
  it("matches the example and the table in the text", () => {
    const result = work();
    expect(result.cpp).toBeCloseTo(3823.75, 6);
    expect(result.ei).toBeCloseTo(1148, 6);
    for (const figure of [
      cad(result.federal),
      cad(result.provincial),
      cad(result.cpp),
      cad(result.net),
      cadCents(result.net / 26),
      cad((work({ province: "BC" }).net - work({ province: "NS" }).net) / 12),
      cad(result.net - work({ savingsPercent: 5 }).net),
    ])
      expect(text).toContain(figure);
    for (const [salary, ...pays] of content.sections[1].table!.rows)
      (["ON", "BC", "AB", "NS"] as const).forEach((province, index) => {
        const { net } = work({
          salary: Number(salary.replace(/[$,]/g, "")),
          province,
        });
        expect(cadCents(net / 12)).toBe(pays[index]);
      });
  });

  it("matches the CRA's online calculator for monthly pay, but for its rounding", () => {
    // Federal tax, provincial tax, CPP and EI, read from the 2027 edition on 29 December 2026.
    for (const [province, pay, ...expected] of [
      ["AB", 2000, 46.77, 0, 98.23, 32.8],
      ["BC", 3000, 176.42, 67.33, 155.73, 49.2],
      ["MB", 5000, 435.73, 380.05, 270.73, 82],
      ["NB", 4900, 422.77, 335.77, 264.98, 80.36],
      ["NS", 5600, 548.82, 547.31, 305.23, 91.84],
      ["NT", 5000, 435.73, 193.78, 270.73, 82],
      ["NU", 5500, 529.42, 157.45, 299.48, 90.2],
      ["ON", 1700, 7.87, 1.16, 80.98, 27.88],
      ["ON", 5833.33, 594.09, 316.75, 318.65, 95.67],
      ["PE", 5000, 435.73, 407.12, 270.73, 82],
      ["SK", 4000, 306.08, 203.38, 213.23, 65.6],
      ["YT", 5833.33, 594.09, 268.72, 318.65, 95.67],
    ] as const) {
      const result = work({ salary: pay * 12, province });
      [result.federal, result.provincial, result.cpp, result.ei].forEach(
        (value, index) =>
          expect(Math.abs(value / 12 - expected[index]), province).toBeLessThan(
            0.05,
          ),
      );
    }
  });

  it("stops CPP and EI at the CRA's yearly maximums", () => {
    const high = work({ salary: 300_000 });
    expect(high.cpp).toBeCloseTo(4209, 6);
    expect(high.cpp2).toBeCloseTo(428, 6);
    expect(high.ei).toBeCloseTo(1161.12, 6);
    expect(high.cppDeduction).toBeCloseTo(732 + 428, 6);
    expect(work({ salary: 3000 }).cpp).toBe(0);
  });

  it("taxes nobody below zero", () => {
    for (const province of Object.keys(PROVINCES) as ProvinceCode[]) {
      const low = work({ salary: 10_000, province });
      expect(low.federal).toBe(0);
      expect(low.provincial).toBe(0);
      expect(low.net).toBeLessThanOrEqual(10_000);
    }
  });

  it("adds Ontario's surtax and reduction", () => {
    // Basic tax of $509.68 is cut by 2 × $306 − $509.68, and the health premium of $287.10 is added.
    expect(work({ salary: 25_000 }).provincial).toBeCloseTo(
      2 * 509.6839 - 612 + 287.1,
      3,
    );
    // By the CRA's formula: 13.16% of the income bracket's figures, both surtaxes and $900.
    const { taxable, provincial } = work({ salary: 230_000 });
    const basic = 0.1316 * taxable - 8168 - 0.0505 * (13_261 + 3477 + 1161.12);
    const surtax = 0.2 * (basic - 5940) + 0.36 * (basic - 7603);
    expect(Math.abs(provincial - (basic + surtax + 900))).toBeLessThan(1);
  });

  it("takes the payroll tax only in two territories", () => {
    expect(work({ province: "NT" }).payrollTax).toBe(1400);
    expect(work({ province: "NU" }).payrollTax).toBe(1400);
    expect(work({ province: "YT" }).payrollTax).toBe(0);
  });

  it("leaves out CPP and EI when asked", () => {
    const result = work({ noCpp: true, noEi: true });
    expect(result.cpp + result.cpp2 + result.ei).toBe(0);
    expect(result.federal).toBeGreaterThan(work().federal);
  });

  it("lists all provinces, best first", () => {
    const list = compareProvinces(example);
    expect(list).toHaveLength(12);
    expect(list[0].net).toBeGreaterThan(list[11].net);
  });

  it("says what is taken from more pay", () => {
    expect(takenFromNext(example)).toBeGreaterThan(30);
    expect(takenFromNext(example)).toBeLessThan(40);
  });
});
