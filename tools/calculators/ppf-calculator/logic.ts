/**
 * Public Provident Fund figures. The rate is the one for October to December 2026, unchanged since
 * April 2020; the Finance Ministry sets it every quarter. Limits, the rule of the 5th and the yearly
 * credit come from published summaries, because the official pages couldn't be read. Checked on 28
 * December 2026.
 */
export const PPF_RATE = 7.1;
export const PPF_LEAST = 500;
export const PPF_MOST = 150_000;
/** Years an account runs before it can be closed or extended by blocks of five. */
export const PPF_YEARS = 15;

/** When the money goes in: once a year or monthly, and by the 5th or later in the month. */
export type Timing = "april" | "monthly" | "monthly-late" | "march";

export type PpfPlan = {
  yearly: number;
  timing: Timing;
  rate: number;
  balance: number;
  years: number;
  /** Deposits stop after this many years; the balance goes on earning. */
  depositYears: number;
};

export type PpfRow = {
  year: number;
  deposit: number;
  interest: number;
  balance: number;
};

/** Returns what is paid in during a month (0 is April) and if it counts for that month's interest. */
const depositIn = (
  month: number,
  yearly: number,
  timing: Timing,
): { amount: number; early: boolean } => {
  if (timing === "april")
    return { amount: month === 0 ? yearly : 0, early: true };
  if (timing === "march")
    return { amount: month === 11 ? yearly : 0, early: false };
  return { amount: yearly / 12, early: timing === "monthly" };
};

/** Runs the account by financial years. Interest counts each month's lowest balance after the 5th and is added in March. */
export const growPpf = (plan: PpfPlan) => {
  const rows: PpfRow[] = [];
  let [balance, deposited, earned] = [plan.balance, 0, 0];
  for (let year = 1; year <= plan.years; year += 1) {
    const deposit = year <= plan.depositYears ? plan.yearly : 0;
    let interest = 0;
    for (let month = 0; month < 12; month += 1) {
      const { amount, early } = depositIn(month, deposit, plan.timing);
      interest += ((balance + (early ? amount : 0)) * plan.rate) / 1200;
      balance += amount;
    }
    interest = Math.round(interest);
    balance += interest;
    deposited += deposit;
    earned += interest;
    rows.push({ year, deposit, interest, balance });
  }
  return { rows, deposited, interest: earned, balance };
};
