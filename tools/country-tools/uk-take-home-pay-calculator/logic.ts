import {
  INCOME_TAX,
  PAYROLL,
  sumTax,
  taxByBand,
  type BandTax,
  type Region,
} from "../_kit/uk";

/** Yearly pay above which 9% goes to each student loan plan. Source: GOV.UK, checked 29 December 2026. */
export const LOAN_THRESHOLDS = {
  plan1: 26_900,
  plan2: 29_385,
  plan4: 33_795,
  plan5: 25_000,
} as const;

export type LoanPlan = keyof typeof LOAN_THRESHOLDS;

const LOAN_RATE = 9;
const POSTGRADUATE = { threshold: 21_000, rate: 6 };

/** How pension money leaves the pay: swapped for salary, taken before tax, or taken after tax. */
export type PensionMethod = "sacrifice" | "beforeTax" | "relief";

export type TakeHomeInput = {
  /** Pay for a year before anything is taken off. */
  salary: number;
  region: Region;
  pensionPercent: number;
  pensionMethod: PensionMethod;
  loan?: LoanPlan;
  postgraduate: boolean;
  /** People over State Pension age pay no National Insurance. */
  overPensionAge: boolean;
};

export type TakeHomeResult = {
  salary: number;
  /** What leaves the pay for the pension. */
  pension: number;
  /** Tax relief the pension provider claims and adds. */
  relief: number;
  allowance: number;
  taxable: number;
  bands: BandTax[];
  tax: number;
  insurance: number;
  loan: number;
  net: number;
  /** Share of the next £100 of pay that goes to tax, National Insurance and loans, in percent. */
  onNext: number;
};

/** Returns the Personal Allowance for an income. */
export const allowanceFor = (income: number): number =>
  Math.max(
    0,
    PAYROLL.personalAllowance - Math.max(0, income - PAYROLL.taperFrom) / 2,
  );

/** Works out one loan's repayments over a year of monthly pay, each rounded down to a pound. */
const repayment = (pay: number, threshold: number, rate: number): number =>
  12 * Math.floor((Math.max(0, pay - threshold) / 12) * (rate / 100) + 1e-9);

/** Works out every deduction for a year. */
const deduct = ({
  salary,
  region,
  pensionPercent,
  pensionMethod,
  loan,
  postgraduate,
  overPensionAge,
}: TakeHomeInput): Omit<TakeHomeResult, "onNext"> => {
  const paidIn = (salary * pensionPercent) / 100;
  // With relief at source, 80% leaves the pay and the provider claims the other 20%.
  const relief = pensionMethod === "relief" ? paidIn * 0.2 : 0;
  const pension = paidIn - relief;
  const insured = pensionMethod === "sacrifice" ? salary - paidIn : salary;
  const taxedPay = pensionMethod === "relief" ? salary : salary - paidIn;

  const allowance = allowanceFor(taxedPay);
  const taxable = Math.max(0, taxedPay - allowance);
  const bands = taxByBand(taxable, INCOME_TAX[region]);
  const tax = sumTax(bands);
  const { primaryThreshold, upperLimit, mainRate, upperRate } = PAYROLL;
  const insurance = overPensionAge
    ? 0
    : (Math.max(0, Math.min(insured, upperLimit) - primaryThreshold) *
        mainRate +
        Math.max(0, insured - upperLimit) * upperRate) /
      100;
  const loans =
    (loan ? repayment(insured, LOAN_THRESHOLDS[loan], LOAN_RATE) : 0) +
    (postgraduate
      ? repayment(insured, POSTGRADUATE.threshold, POSTGRADUATE.rate)
      : 0);
  return {
    salary,
    pension,
    relief,
    allowance,
    taxable,
    bands,
    tax,
    insurance,
    loan: loans,
    net: salary - pension - tax - insurance - loans,
  };
};

/** Works out take-home pay for a year, and how much of a raise would be left. */
export const calculateTakeHome = (input: TakeHomeInput): TakeHomeResult => {
  const now = deduct(input);
  // A raise of £1,200 is £100 a month, so whole-pound loan repayments don't distort the share.
  const more = deduct({ ...input, salary: input.salary + 1200 });
  const taken = (result: Omit<TakeHomeResult, "onNext">): number =>
    result.tax + result.insurance + result.loan;
  return { ...now, onNext: ((taken(more) - taken(now)) / 1200) * 100 };
};
