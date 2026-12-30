/** Longest loan the tools work out, in months. */
export const MAX_LOAN_MONTHS = 600;

/** Turns a yearly percentage into the monthly rate lenders use, as a fraction. */
export const monthlyRate = (yearlyPercent: number): number =>
  yearlyPercent / 1200;

/** Returns the fixed monthly payment that clears a loan in the given months. */
export const loanPayment = (
  amount: number,
  rate: number,
  months: number,
): number =>
  rate === 0
    ? amount / months
    : (amount * rate) / -Math.expm1(-months * Math.log1p(rate));

export type LoanRow = {
  month: number;
  /** Everything paid this month, extra included. */
  paid: number;
  interest: number;
  principal: number;
  /** Part of the principal paid on top of the usual payment. */
  extra: number;
  balance: number;
};

/** Runs a loan month by month until it is cleared; empty when the payment never covers the interest. */
export const loanSchedule = (
  amount: number,
  rate: number,
  payment: number,
  extraIn: (month: number) => number = () => 0,
  /** Longest schedule, for loans that are paid more often than monthly. */
  limit = 2 * MAX_LOAN_MONTHS,
): LoanRow[] => {
  const rows: LoanRow[] = [];
  let balance = amount;
  if (amount * rate >= payment) return rows;
  // Under half a paisa left is rounding dust, not debt.
  for (let month = 1; balance > 0.005 && month <= limit; month += 1) {
    const interest = balance * rate;
    const usual = Math.min(payment - interest, balance);
    const extra = Math.min(extraIn(month), balance - usual);
    const left = balance - usual - extra;
    balance = left < 0.005 ? 0 : left;
    rows.push({
      month,
      paid: interest + usual + extra,
      interest,
      principal: usual + extra,
      extra,
      balance,
    });
  }
  return rows;
};

/** Adds up the interest in a schedule. */
export const totalInterest = (rows: readonly LoanRow[]): number =>
  rows.reduce((total, row) => total + row.interest, 0);

/** Groups a schedule into loan years, each ending with that year's closing balance. */
export const byLoanYear = (
  rows: readonly LoanRow[],
  perYear = 12,
): LoanRow[] => {
  const years: LoanRow[] = [];
  for (const row of rows) {
    const index = Math.floor((row.month - 1) / perYear);
    const year = years[index];
    years[index] = year
      ? {
          month: year.month,
          paid: year.paid + row.paid,
          interest: year.interest + row.interest,
          principal: year.principal + row.principal,
          extra: year.extra + row.extra,
          balance: row.balance,
        }
      : { ...row, month: index + 1 };
  }
  return years;
};
