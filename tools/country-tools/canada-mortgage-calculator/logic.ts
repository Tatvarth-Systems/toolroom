import {
  loanPayment,
  loanSchedule,
  totalInterest,
  type LoanRow,
} from "../../calculators/_kit/loan";

/** How interest compounds: twice a year on a fixed rate, usually monthly on a variable one. */
export type RateType = "fixed" | "variable";

export type Frequency =
  | "monthly"
  | "semiMonthly"
  | "biweekly"
  | "fastBiweekly"
  | "weekly"
  | "fastWeekly";

/** Payments in a year, and for accelerated ones the part of a monthly payment each one is. */
export const FREQUENCIES: Readonly<
  Record<Frequency, { perYear: number; share?: number }>
> = {
  monthly: { perYear: 12 },
  semiMonthly: { perYear: 24 },
  biweekly: { perYear: 26 },
  fastBiweekly: { perYear: 26, share: 1 / 2 },
  weekly: { perYear: 52 },
  fastWeekly: { perYear: 52, share: 1 / 4 },
};

/**
 * Mortgage insurance as a percentage of the loan, by the largest loan as a share of the price.
 * Sources: CMHC's premium schedule and its notice on 30-year amortizations, checked 29 December 2026.
 */
export const PREMIUMS = [
  { upTo: 85, rate: 2.8 },
  { upTo: 90, rate: 3.1 },
  { upTo: 95, rate: 4 },
] as const;

/** Added to the premium when an insured loan runs for more than 25 years. */
export const LONG_SURCHARGE = 0.2;

/** Homes at this price or above can't have an insured mortgage. */
export const INSURED_PRICE_LIMIT = 1_500_000;

export type MortgageInput = {
  price: number;
  down: number;
  yearlyPercent: number;
  rateType: RateType;
  /** Amortization, in years. */
  years: number;
  /** Term until renewal, in years. */
  term: number;
  frequency: Frequency;
  /** Extra paid with every payment. */
  extra: number;
};

export type MortgageAnswer = {
  downPercent: number;
  minimumDown: number;
  premiumRate: number;
  premium: number;
  /** The mortgage with the premium added. */
  loan: number;
  /** Rate for one payment period, as a fraction. */
  rate: number;
  perYear: number;
  payment: number;
  /** What the same loan costs with one payment a month. */
  monthlyPayment: number;
  rows: LoanRow[];
  interest: number;
  /** Interest with the slowest schedule: monthly payments and nothing extra. */
  monthlyInterest: number;
  /** Years until the loan is gone. */
  yearsToPay: number;
  /** Left to renew when the term ends. */
  balance: number;
  termInterest: number;
  /** The rate a lender must test an uninsured borrower at, and the monthly payment at that rate. */
  testRate: number;
  testPayment: number;
};

/** Returns the smallest down payment allowed. Source: Financial Consumer Agency of Canada, checked 29 December 2026. */
export const minimumDown = (price: number): number =>
  price >= INSURED_PRICE_LIMIT
    ? price * 0.2
    : Math.min(price, 500_000) * 0.05 + Math.max(0, price - 500_000) * 0.1;

/** Turns the yearly rate into the rate for one payment, as a fraction. */
export const periodRate = (
  yearlyPercent: number,
  rateType: RateType,
  perYear: number,
): number => {
  const compounding = rateType === "fixed" ? 2 : 12;
  return Math.expm1(
    (compounding / perYear) * Math.log1p(yearlyPercent / 100 / compounding),
  );
};

/** Returns the insurance rate for a loan, in percent; 0 when it isn't needed. */
export const premiumRateFor = (
  price: number,
  down: number,
  years: number,
): number => {
  const share = ((price - down) / price) * 100;
  if (share <= 80 + 1e-9 || price >= INSURED_PRICE_LIMIT) return 0;
  const step =
    PREMIUMS.find(({ upTo }) => share <= upTo + 1e-9) ??
    PREMIUMS[PREMIUMS.length - 1];
  return step.rate + (years > 25 ? LONG_SURCHARGE : 0);
};

/** Works out a Canadian mortgage: insurance, the payment, the schedule and the balance at renewal. */
export const calculateMortgage = ({
  price,
  down,
  yearlyPercent,
  rateType,
  years,
  term,
  frequency,
  extra,
}: MortgageInput): MortgageAnswer => {
  const premiumRate = premiumRateFor(price, down, years);
  const premium = ((price - down) * premiumRate) / 100;
  const loan = price - down + premium;

  const { perYear, share } = FREQUENCIES[frequency];
  const rate = periodRate(yearlyPercent, rateType, perYear);
  const monthly = periodRate(yearlyPercent, rateType, 12);
  const monthlyPayment = loanPayment(loan, monthly, years * 12);
  const payment = share
    ? monthlyPayment * share
    : loanPayment(loan, rate, years * perYear);
  // A little room, because the last payment may fall just after the end.
  const rows = loanSchedule(
    loan,
    rate,
    payment,
    () => extra,
    years * perYear + 2,
  );

  const inTerm = rows.slice(0, term * perYear);
  const testRate = Math.max(yearlyPercent + 2, 5.25);
  return {
    downPercent: (down / price) * 100,
    minimumDown: minimumDown(price),
    premiumRate,
    premium,
    loan,
    rate,
    perYear,
    payment,
    monthlyPayment,
    rows,
    interest: totalInterest(rows),
    monthlyInterest: monthlyPayment * years * 12 - loan,
    yearsToPay: rows.length / perYear,
    balance: inTerm.at(-1)?.balance ?? loan,
    termInterest: totalInterest(inTerm),
    testRate,
    testPayment: loanPayment(
      loan,
      periodRate(testRate, rateType, 12),
      years * 12,
    ),
  };
};
