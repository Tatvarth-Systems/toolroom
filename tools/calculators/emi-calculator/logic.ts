import {
  loanPayment,
  loanSchedule,
  MAX_LOAN_MONTHS,
  monthlyRate,
  totalInterest,
  type LoanRow,
} from "../_kit/loan";

export type LoanAnswer = {
  amount: number;
  payment: number;
  /** Monthly interest rate as a fraction, on the reducing balance. */
  rate: number;
  interest: number;
  rows: LoanRow[];
};

/** Runs a loan and gathers its totals. */
const describeLoan = (
  amount: number,
  payment: number,
  rate: number,
): LoanAnswer => {
  const rows = loanSchedule(amount, rate, payment);
  return { amount, payment, rate, interest: totalInterest(rows), rows };
};

/** Finds the EMI on a loan charged on the reducing balance, as nearly all bank loans are. */
export const findPayment = (
  amount: number,
  yearlyPercent: number,
  months: number,
): LoanAnswer => {
  const rate = monthlyRate(yearlyPercent);
  return describeLoan(amount, loanPayment(amount, rate, months), rate);
};

/** Finds the monthly rate at which a payment clears a loan in the given months, by halving the gap. */
export const rateForPayment = (
  amount: number,
  payment: number,
  months: number,
): number => {
  if (payment * months <= amount) return 0;
  let [low, high] = [0, payment / amount];
  for (let step = 0; step < 100; step += 1) {
    const middle = (low + high) / 2;
    if (loanPayment(amount, middle, months) > payment) high = middle;
    else low = middle;
  }
  return (low + high) / 2;
};

/** Finds the EMI on a flat-rate loan, where interest is charged on the full amount throughout. */
export const findFlatPayment = (
  amount: number,
  yearlyPercent: number,
  months: number,
): LoanAnswer => {
  const payment = (amount + (amount * yearlyPercent * months) / 1200) / months;
  return describeLoan(amount, payment, rateForPayment(amount, payment, months));
};

/** Finds the largest loan a monthly payment can clear in the given months. */
export const findAmount = (
  payment: number,
  yearlyPercent: number,
  months: number,
): LoanAnswer => {
  const rate = monthlyRate(yearlyPercent);
  return describeLoan(payment / loanPayment(1, rate, months), payment, rate);
};

/** Finds how long a payment takes to clear a loan; the last payment is usually smaller. */
export const findMonths = (
  amount: number,
  yearlyPercent: number,
  payment: number,
): { answer?: LoanAnswer; error?: string } => {
  const answer = describeLoan(amount, payment, monthlyRate(yearlyPercent));
  if (!answer.rows.length)
    return { error: "This EMI doesn't cover the first month's interest" };
  return answer.rows.length > MAX_LOAN_MONTHS
    ? { error: "This would take more than 50 years" }
    : { answer };
};
