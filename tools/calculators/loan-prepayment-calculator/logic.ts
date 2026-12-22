import {
  loanPayment,
  loanSchedule,
  monthlyRate,
  totalInterest,
  type LoanRow,
} from "../_kit/loan";

export type PrepaymentKind = "once" | "monthly" | "yearly";

export type PrepaymentInput = {
  balance: number;
  yearlyPercent: number;
  monthsLeft: number;
  extra: number;
  kind: PrepaymentKind;
  /** Month the first extra payment goes in, counting the next EMI as 1. */
  startMonth: number;
  /** Charge on each extra payment, as a percentage of it. */
  feePercent: number;
};

export type Plan = {
  rows: LoanRow[];
  interest: number;
  fees: number;
  /** EMI once the extra has been paid. */
  payment: number;
};

export type PrepaymentAnswer = {
  payment: number;
  before: Plan;
  /** Same EMI, so the loan ends sooner. */
  shorter: Plan;
  /** Same end date with a smaller EMI; only for a single extra payment. */
  lower?: Plan;
  monthsSaved: number;
  /** Interest saved after any prepayment charge. */
  saved: number;
};

/** Compares a loan with and without extra payments. */
export const comparePrepayment = ({
  balance,
  yearlyPercent,
  monthsLeft,
  extra,
  kind,
  startMonth,
  feePercent,
}: PrepaymentInput): PrepaymentAnswer => {
  const rate = monthlyRate(yearlyPercent);
  const payment = loanPayment(balance, rate, monthsLeft);

  /** Gathers a schedule's totals, with the charge on whatever was actually prepaid. */
  const plan = (rows: LoanRow[], emi: number): Plan => ({
    rows,
    interest: totalInterest(rows),
    fees:
      (rows.reduce((total, row) => total + row.extra, 0) * feePercent) / 100,
    payment: emi,
  });
  /** Says how much extra goes in with a given month's EMI. */
  const extraIn = (month: number): number => {
    const since = month - startMonth;
    const due =
      since === 0 ||
      (since > 0 &&
        (kind === "monthly" || (kind === "yearly" && since % 12 === 0)));
    return due ? extra : 0;
  };

  const before = plan(loanSchedule(balance, rate, payment), payment);
  const shorter = plan(loanSchedule(balance, rate, payment, extraIn), payment);

  /** Works out the plan that keeps the end date and lowers the EMI after one extra payment. */
  const lowerPlan = (): Plan | undefined => {
    const first = shorter.rows.slice(0, startMonth);
    const left = first.at(-1)?.balance ?? 0;
    const rest = monthsLeft - startMonth;
    if (kind !== "once" || !left || rest < 1) return undefined;
    const emi = loanPayment(left, rate, rest);
    const later = loanSchedule(left, rate, emi).map((row) => ({
      ...row,
      month: row.month + startMonth,
    }));
    return plan([...first, ...later], emi);
  };

  return {
    payment,
    before,
    shorter,
    lower: lowerPlan(),
    monthsSaved: before.rows.length - shorter.rows.length,
    saved: before.interest - shorter.interest - shorter.fees,
  };
};
