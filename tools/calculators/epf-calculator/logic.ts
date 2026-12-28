import { pfMonth, type PfBase } from "../_kit/provident-fund";

export type PfPlan = {
  basic: number;
  base: PfBase;
  pensionMember: boolean;
  /** Extra from the employee, as a share of basic pay. */
  voluntaryPercent: number;
  balance: number;
  /** Pay rise each year. */
  raise: number;
  /** Yearly interest. */
  interest: number;
  years: number;
};

export type PfYear = {
  year: number;
  basic: number;
  employee: number;
  employer: number;
  interest: number;
  balance: number;
};

export type PfGrowth = {
  rows: PfYear[];
  employee: number;
  employer: number;
  pension: number;
  interest: number;
  balance: number;
};

/**
 * Runs the fund year by year. Interest is counted on each month's opening balance and added once a
 * year, and a month's money starts earning from the next month.
 */
export const growFund = (plan: PfPlan): PfGrowth => {
  const total: PfGrowth = {
    rows: [],
    employee: 0,
    employer: 0,
    pension: 0,
    interest: 0,
    balance: plan.balance,
  };
  for (let year = 1; year <= plan.years; year += 1) {
    const basic = plan.basic * (1 + plan.raise / 100) ** (year - 1);
    const month = pfMonth(basic, plan);
    const own = month.employee + month.voluntary;
    let interest = 0;
    for (let index = 0; index < 12; index += 1) {
      interest += (total.balance * plan.interest) / 1200;
      total.balance += own + month.employer;
    }
    interest = Math.round(interest);
    total.balance += interest;
    total.employee += own * 12;
    total.employer += month.employer * 12;
    total.pension += month.pension * 12;
    total.interest += interest;
    total.rows.push({
      year,
      basic,
      employee: own * 12,
      employer: month.employer * 12,
      interest,
      balance: total.balance,
    });
  }
  return total;
};
