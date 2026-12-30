/** Limits for 2027. Source: IRS Notice 2026-66, checked December 29, 2026. */
export const LIMITS = {
  year: 2027,
  /** Most an employee can put in. */
  deferral: 25_500,
  /** Extra from the year someone turns 50. */
  catchUp: 8500,
  /** Extra in the years someone turns 60, 61, 62 or 63, instead of the usual catch-up. */
  higherCatchUp: 11_750,
  /** Most from employee and employer together, without the catch-up. */
  total: 75_000,
  /** Pay above this doesn't count towards the match. */
  pay: 375_000,
  /** Someone paid more than this by the employer in 2026 must make 2027 catch-up payments as Roth. */
  rothCatchUpFrom: 155_000,
} as const;

/** Returns the catch-up amount for the age someone reaches during a year. */
export const catchUpAt = (age: number): number => {
  if (age >= 60 && age <= 63) return LIMITS.higherCatchUp;
  return age >= 50 ? LIMITS.catchUp : 0;
};

/** One step of an employer's match, such as 50% of the next 2% of pay. */
export type MatchStep = { percent: number; upTo: number };

/** Works out the employer's share of pay for someone who puts in a share of pay, both in percent. */
export const matchPercent = (
  contribution: number,
  steps: readonly MatchStep[],
): number => {
  let left = contribution;
  let match = 0;
  for (const { percent, upTo } of steps) {
    const matched = Math.min(left, upTo);
    match += (matched * percent) / 100;
    left -= matched;
  }
  return match;
};

export type PlanInput = {
  /** Age reached during 2027. */
  age: number;
  retireAt: number;
  pay: number;
  /** Raise each year, in percent. */
  raise: number;
  /** Share of pay the employee puts in, in percent. */
  contribution: number;
  match: readonly MatchStep[];
  balance: number;
  /** Return each year, in percent. */
  growth: number;
  /** Price rises each year, in percent; the limits are assumed to follow them. */
  inflation: number;
};

export type PlanYear = {
  year: number;
  age: number;
  pay: number;
  own: number;
  employer: number;
  growth: number;
  balance: number;
};

export type PlanResult = {
  years: PlanYear[];
  own: number;
  employer: number;
  growth: number;
  balance: number;
  /** The final balance in today's prices. */
  inTodaysMoney: number;
  /** Most the employee could put in during the first year. */
  firstLimit: number;
  /** What the chosen share of pay asks for in the first year, before the limit. */
  firstWanted: number;
  /** Match given up in the first year by putting in too little. */
  missedMatch: number;
  /** Share of pay that brings in all the match the limits allow in the first year. */
  matchNeeds: number;
  /** Match lost in the first year because the limit on the employee's own deposits comes first. */
  cappedMatch: number;
};

/** Works out what the employer adds in a year; `prices` lifts this year's limits for a later one. */
const employerShare = (
  own: number,
  salary: number,
  match: PlanInput["match"],
  prices: number,
): number => {
  const counted = Math.min(salary, LIMITS.pay * prices);
  const share = counted > 0 ? (own / counted) * 100 : 0;
  return Math.min(
    (counted * matchPercent(share, match)) / 100,
    Math.max(
      0,
      LIMITS.total * prices - Math.min(own, LIMITS.deferral * prices),
    ),
  );
};

/** Grows a 401(k) year by year with monthly deposits, until the year before retirement ends. */
export const projectPlan = ({
  age,
  retireAt,
  pay,
  raise,
  contribution,
  match,
  balance,
  growth,
  inflation,
}: PlanInput): PlanResult => {
  const yearly = 1 + growth / 100;
  const monthly = yearly ** (1 / 12) - 1;
  // What twelve equal deposits of a twelfth, each at the end of a month, are worth after the year.
  const depositGrowth = monthly === 0 ? 1 : (yearly - 1) / monthly / 12;
  const full = match.reduce((sum, { upTo }) => sum + upTo, 0);

  const years: PlanYear[] = [];
  let total = balance;
  for (let index = 0; index < retireAt - age; index += 1) {
    const prices = (1 + inflation / 100) ** index;
    const salary = pay * (1 + raise / 100) ** index;
    const limit = (LIMITS.deferral + catchUpAt(age + index)) * prices;
    const own = Math.min((salary * contribution) / 100, limit);
    const employer = employerShare(own, salary, match, prices);
    const grown = total * yearly + (own + employer) * depositGrowth;
    years.push({
      year: LIMITS.year + index,
      age: age + index,
      pay: salary,
      own,
      employer,
      growth: grown - total - own - employer,
      balance: grown,
    });
    total = grown;
  }

  /** Adds up one column of the years. */
  const sum = (key: "own" | "employer" | "growth"): number =>
    years.reduce((all, row) => all + row[key], 0);
  const counted = Math.min(pay, LIMITS.pay);
  const firstLimit = LIMITS.deferral + catchUpAt(age);
  // The most that is worth putting in for the match alone, and what it brings.
  const enough = Math.min((counted * full) / 100, firstLimit);
  const best = employerShare(enough, pay, match, 1);
  const now = employerShare(
    Math.min((pay * contribution) / 100, firstLimit),
    pay,
    match,
    1,
  );
  return {
    years,
    own: sum("own"),
    employer: sum("employer"),
    growth: sum("growth"),
    balance: total,
    inTodaysMoney: total / (1 + inflation / 100) ** (retireAt - age),
    firstLimit,
    firstWanted: (pay * contribution) / 100,
    missedMatch: Math.max(0, best - now),
    matchNeeds: pay > 0 ? (enough / pay) * 100 : 0,
    cappedMatch: Math.max(
      0,
      (counted * matchPercent(full, match)) / 100 - best,
    ),
  };
};
