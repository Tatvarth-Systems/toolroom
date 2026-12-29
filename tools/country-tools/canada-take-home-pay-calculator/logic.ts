import { sumTax, taxByBand, type BandTax } from "../_kit/bands";
import {
  CANADA,
  FEDERAL_BANDS,
  PROVINCES,
  type ProvinceCode,
} from "../_kit/canada";

/** Territories that take a payroll tax from wages, in percent. Sources: their finance departments, checked 29 December 2026. */
const PAYROLL_TAX: Partial<Record<ProvinceCode, number>> = { NT: 2, NU: 2 };

export type TakeHomeInput = {
  /** Pay for a year before anything is taken off. */
  salary: number;
  province: ProvinceCode;
  /** Share of pay that goes to an RRSP or pension plan through payroll. */
  savingsPercent: number;
  /** People under 18, from 70, or who opted out from 65 pay no CPP. */
  noCpp: boolean;
  /** Owners and some relatives of owners pay no EI. */
  noEi: boolean;
};

export type TakeHomeResult = {
  salary: number;
  savings: number;
  cpp: number;
  /** The second CPP contribution, on pay above the first limit. */
  cpp2: number;
  ei: number;
  /** CPP that is taken off taxable income instead of earning a credit. */
  cppDeduction: number;
  taxable: number;
  federalBands: BandTax[];
  /** Federal amounts that earn a credit at the lowest rate. */
  credits: number;
  federal: number;
  provincial: number;
  /** Payroll tax in the Northwest Territories and Nunavut. */
  payrollTax: number;
  net: number;
};

/** Returns the federal basic personal amount, which shrinks for high incomes. */
export const federalBasic = (income: number): number => {
  const { basicAmount, basicAmountLow, basicFallsFrom, basicFallsTo } = CANADA;
  const share = (income - basicFallsFrom) / (basicFallsTo - basicFallsFrom);
  return (
    basicAmount -
    (basicAmount - basicAmountLow) * Math.min(1, Math.max(0, share))
  );
};

/** Returns the Ontario Health Premium for a taxable income. */
export const healthPremium = (income: number): number => {
  /** One step: the premium climbs from a base to a cap once income passes a point. */
  const step = (from: number, base: number, rate: number, cap: number) =>
    Math.min(cap, base + rate * (income - from));
  if (income <= 20_000) return 0;
  if (income <= 36_000) return step(20_000, 0, 0.06, 300);
  if (income <= 48_000) return step(36_000, 300, 0.06, 450);
  if (income <= 72_000) return step(48_000, 450, 0.25, 600);
  if (income <= 200_000) return step(72_000, 600, 0.25, 750);
  return step(200_000, 750, 0.25, 900);
};

/** Returns a province's basic personal amount for an income. */
const provincialBasic = (province: ProvinceCode, income: number): number => {
  const { basic } = PROVINCES[province];
  if (province === "YT") return federalBasic(income);
  if (province === "MB")
    return basic * (1 - Math.min(1, Math.max(0, (income - 200_000) / 200_000)));
  return basic;
};

/** Works out provincial tax with the surtaxes and reductions that Ontario and British Columbia add. */
const provincialTax = (
  province: ProvinceCode,
  taxable: number,
  paidIn: number,
  salary: number,
): number => {
  const { bands } = PROVINCES[province];
  const employment =
    province === "YT" ? Math.min(CANADA.employmentAmount, salary) : 0;
  // Alberta's extra credit starts above $62,424 of claims, more than the basic amount can reach.
  const credits =
    ((provincialBasic(province, taxable) + paidIn + employment) *
      bands[0].rate) /
    100;
  const basic = Math.max(0, sumTax(taxByBand(taxable, bands)) - credits);
  if (province === "ON") {
    const surtax =
      Math.max(0, basic - 5940) * 0.2 + Math.max(0, basic - 7603) * 0.36;
    const before = basic + surtax;
    const reduction = Math.min(before, Math.max(0, 2 * 306 - before));
    return before - reduction + healthPremium(taxable);
  }
  if (province === "BC") {
    const reduction =
      taxable > 44_952 ? 0 : 690 - Math.max(0, taxable - 25_570) * 0.0356;
    return Math.max(0, basic - reduction);
  }
  return basic;
};

/** Works out take-home pay for a year, following the CRA's payroll formulas. */
export const calculateTakeHome = ({
  salary,
  province,
  savingsPercent,
  noCpp,
  noEi,
}: TakeHomeInput): TakeHomeResult => {
  const savings = (salary * savingsPercent) / 100;
  const insured = Math.max(
    0,
    Math.min(salary, CANADA.cppLimit) - CANADA.cppExemption,
  );
  const cpp = noCpp ? 0 : (insured * CANADA.cppRate) / 100;
  const cpp2 = noCpp
    ? 0
    : (Math.max(0, Math.min(salary, CANADA.cpp2Limit) - CANADA.cppLimit) *
        CANADA.cpp2Rate) /
      100;
  const ei = noEi
    ? 0
    : (Math.min(salary, CANADA.eiLimit) * CANADA.eiRate) / 100;

  const baseCpp = (cpp * CANADA.cppBaseRate) / CANADA.cppRate;
  const cppDeduction = cpp - baseCpp + cpp2;
  const taxable = Math.max(0, salary - savings - cppDeduction);
  const paidIn = baseCpp + ei;

  const federalBands = taxByBand(taxable, FEDERAL_BANDS);
  const credits =
    federalBasic(taxable) + Math.min(CANADA.employmentAmount, salary) + paidIn;
  const federal = Math.max(
    0,
    sumTax(federalBands) - (credits * FEDERAL_BANDS[0].rate) / 100,
  );
  const provincial = provincialTax(province, taxable, paidIn, salary);
  const payrollTax = (salary * (PAYROLL_TAX[province] ?? 0)) / 100;
  return {
    salary,
    savings,
    cpp,
    cpp2,
    ei,
    cppDeduction,
    taxable,
    federalBands,
    credits,
    federal,
    provincial,
    payrollTax,
    net: salary - savings - cpp - cpp2 - ei - federal - provincial - payrollTax,
  };
};

/** Works out how much of the next $100 of pay goes to deductions, over a raise of $100 a month. */
export const takenFromNext = (input: TakeHomeInput): number => {
  /** Adds up everything but savings. */
  const taken = (result: TakeHomeResult) =>
    result.salary - result.savings - result.net;
  const now = calculateTakeHome(input);
  const more = calculateTakeHome({ ...input, salary: input.salary + 1200 });
  return ((taken(more) - taken(now)) / 1200) * 100;
};

/** Works out the same pay in every province and territory, best first. */
export const compareProvinces = (
  input: TakeHomeInput,
): { province: ProvinceCode; net: number }[] =>
  (Object.keys(PROVINCES) as ProvinceCode[])
    .map((province) => ({
      province,
      net: calculateTakeHome({ ...input, province }).net,
    }))
    .sort((first, second) => second.net - first.net);
