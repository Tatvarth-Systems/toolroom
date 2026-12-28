/** Longest plan worked out; money that lasts this long is called lasting. */
export const MAX_YEARS = 60;

export type SwpPlan = {
  amount: number;
  monthly: number;
  rate: number;
  /** Rise in the withdrawal each year, to keep up with prices. */
  raise: number;
};

export type SwpRow = {
  year: number;
  monthly: number;
  withdrawn: number;
  growth: number;
  balance: number;
};

/** Takes money out at the end of every month until it is gone or the years are over; a first year with another return can be set. */
export const runSwp = (
  { amount, monthly, rate, raise }: SwpPlan,
  years = MAX_YEARS,
  firstYearRate = rate,
) => {
  const rows: SwpRow[] = [];
  let [balance, take, months, withdrawn] = [amount, monthly, 0, 0];
  for (let year = 1; year <= years && balance > 0; year += 1) {
    const row = { year, monthly: take, withdrawn: 0, growth: 0, balance: 0 };
    // A yearly fall is spread so that twelve months together give exactly that fall.
    const step =
      year === 1 && firstYearRate !== rate
        ? (1 + firstYearRate / 100) ** (1 / 12) - 1
        : rate / 1200;
    for (let month = 0; month < 12 && balance > 0; month += 1) {
      const growth = balance * step;
      const paid = Math.min(take, balance + growth);
      balance = balance + growth - paid;
      if (balance < 0.005) balance = 0;
      row.growth += growth;
      row.withdrawn += paid;
      months += 1;
    }
    withdrawn += row.withdrawn;
    row.balance = balance;
    rows.push(row);
    take *= 1 + raise / 100;
  }
  return { rows, months, withdrawn, balance, runsOut: balance === 0 };
};

/** Finds the first monthly amount that uses up the money in exactly the given years. */
export const amountFor = (
  plan: Omit<SwpPlan, "monthly">,
  years: number,
): number => {
  let [low, high] = [0, plan.amount * (1 + plan.rate / 100)];
  for (let step = 0; step < 80; step += 1) {
    const middle = (low + high) / 2;
    const { months, runsOut } = runSwp({ ...plan, monthly: middle }, years);
    if (runsOut && months <= years * 12) high = middle;
    else low = middle;
  }
  return low;
};
