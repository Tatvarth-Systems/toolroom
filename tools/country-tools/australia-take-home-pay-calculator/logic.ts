import {
  AUSTRALIA,
  INCOME_TAX,
  LOAN_STEPS,
  SURCHARGE,
  type Residency,
} from "../_kit/australia";
import { sumTax, taxByBand, type BandTax } from "../_kit/bands";

export type TakeHomeInput = {
  /** Pay for a year, with or without the employer's super. */
  salary: number;
  superIncluded: boolean;
  residency: Residency;
  /** HELP, HECS or another study loan. */
  loan: boolean;
  /** Extra super taken from pay before tax, for a year. */
  sacrifice: number;
  hospitalCover: boolean;
};

export type TakeHomeResult = {
  /** Pay without super. */
  base: number;
  employerSuper: number;
  sacrifice: number;
  taxable: number;
  bands: BandTax[];
  tax: number;
  medicare: number;
  loan: number;
  /** What reaches the bank over the year. */
  net: number;
  /** Low income tax offset, which comes back with the tax return. */
  offset: number;
  /** Medicare levy surcharge, which is charged with the tax return. */
  surcharge: number;
};

/** Splits a package into pay and super; pay above the limit earns no compulsory super. */
export const splitPackage = (
  total: number,
): { base: number; employerSuper: number } => {
  const { superRate, superPayLimit } = AUSTRALIA;
  const most = (superPayLimit * superRate) / 100;
  const base = Math.max(total / (1 + superRate / 100), total - most);
  return { base, employerSuper: total - base };
};

/** Returns the low income tax offset for a taxable income. */
export const lowIncomeOffset = (taxable: number): number =>
  Math.max(
    0,
    700 -
      Math.max(0, Math.min(taxable, 45_000) - 37_500) * 0.05 -
      Math.max(0, taxable - 45_000) * 0.015,
  );

/** Returns the year's compulsory repayment of a study loan. */
export const loanRepayment = (income: number): number =>
  income >= LOAN_STEPS[2].upTo
    ? income * 0.1
    : sumTax(taxByBand(income, LOAN_STEPS));

/** Works out take-home pay for a year, and what the tax return adds or takes. */
export const calculateTakeHome = ({
  salary,
  superIncluded,
  residency,
  loan,
  sacrifice,
  hospitalCover,
}: TakeHomeInput): TakeHomeResult => {
  const { medicareFrom, medicareRate, superRate, superPayLimit } = AUSTRALIA;
  const { base, employerSuper } = superIncluded
    ? splitPackage(salary)
    : {
        base: salary,
        employerSuper: (Math.min(salary, superPayLimit) * superRate) / 100,
      };
  const taxable = base - sacrifice;
  const bands = taxByBand(taxable, INCOME_TAX[residency]);
  const fullTax = sumTax(bands);
  const resident = residency === "resident";
  const medicare = resident
    ? Math.min(
        (taxable * medicareRate) / 100,
        Math.max(0, taxable - medicareFrom) * 0.1,
      )
    : 0;
  // Salary sacrificed into super still counts for study loans and for the surcharge.
  const repayment = loan ? loanRepayment(base) : 0;
  const surchargeRate =
    resident && !hospitalCover
      ? (SURCHARGE.find(({ from }) => base > from)?.rate ?? 0)
      : 0;
  return {
    base,
    employerSuper,
    sacrifice,
    taxable,
    bands,
    tax: fullTax,
    medicare,
    loan: repayment,
    net: taxable - fullTax - medicare - repayment,
    offset: resident ? Math.min(lowIncomeOffset(taxable), fullTax) : 0,
    surcharge: (taxable * surchargeRate) / 100,
  };
};
