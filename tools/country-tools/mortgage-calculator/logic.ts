import {
  loanPayment,
  loanSchedule,
  monthlyRate,
  totalInterest,
  type LoanRow,
} from "../../calculators/_kit/loan";

/** When mortgage insurance ends: at 80% because the owner asks, or at 78% by itself. */
export type PmiEnd = "request" | "automatic";

export type MortgageInput = {
  price: number;
  down: number;
  yearlyPercent: number;
  months: number;
  /** Property tax for a year. */
  propertyTax: number;
  /** Home insurance for a year. */
  insurance: number;
  /** Homeowners association fee for a month. */
  hoa: number;
  /** Mortgage insurance for a year, as a percentage of the loan. */
  pmiPercent: number;
  pmiEnd: PmiEnd;
  /** Extra paid towards the loan every month. */
  extra: number;
};

export type MortgageAnswer = {
  loan: number;
  /** Down payment as a percentage of the price. */
  downPercent: number;
  /** Principal and interest. */
  payment: number;
  tax: number;
  insurance: number;
  hoa: number;
  pmi: number;
  /** Everything due in the first month, without the extra payment. */
  total: number;
  /** Month of the last mortgage insurance payment; 0 when there is none. */
  pmiMonths: number;
  pmiTotal: number;
  rows: LoanRow[];
  interest: number;
  /** Interest without the extra payments. */
  usualInterest: number;
  monthsSaved: number;
};

/** Finds the payment that brings the balance down to a limit. */
const monthAt = (rows: readonly LoanRow[], limit: number): number =>
  rows.find((row) => row.balance <= limit)?.month ?? rows.length;

/** Works out a US mortgage: the full monthly payment, the schedule, and what extra payments save. */
export const calculateMortgage = ({
  price,
  down,
  yearlyPercent,
  months,
  propertyTax,
  insurance,
  hoa,
  pmiPercent,
  pmiEnd,
  extra,
}: MortgageInput): MortgageAnswer => {
  const loan = price - down;
  const rate = monthlyRate(yearlyPercent);
  const payment = loanPayment(loan, rate, months);
  const usual = loanSchedule(loan, rate, payment);
  const rows = loanSchedule(loan, rate, payment, () => extra);

  const insured = loan > price * 0.8 && pmiPercent > 0;
  const pmi = insured ? (loan * pmiPercent) / 1200 : 0;
  // By law the automatic end follows the original schedule, whatever extra was paid, and comes no
  // later than the middle of the term. A request can follow the real balance.
  const automatic = Math.min(
    monthAt(usual, price * 0.78),
    Math.ceil(months / 2),
  );
  const lastPmi =
    pmiEnd === "request"
      ? Math.min(monthAt(rows, price * 0.8), automatic)
      : automatic;
  const pmiMonths = insured ? Math.min(lastPmi, rows.length) : 0;

  const tax = propertyTax / 12;
  const cover = insurance / 12;
  const interest = totalInterest(rows);
  const usualInterest = totalInterest(usual);
  return {
    loan,
    downPercent: (down / price) * 100,
    payment,
    tax,
    insurance: cover,
    hoa,
    pmi,
    total: payment + tax + cover + hoa + pmi,
    pmiMonths,
    pmiTotal: pmi * pmiMonths,
    rows,
    interest,
    usualInterest,
    monthsSaved: usual.length - rows.length,
  };
};
