/** How far ahead to look; past ten years the answer is "it lasts". */
export const MAX_MONTHS = 120;

export type RunwayInput = {
  cash: number;
  /** Money collected in the first month. */
  income: number;
  /** Change in collections each month, in percent; can be negative. */
  growth: number;
  expenses: number;
  /** A single large payment, such as GST, advance tax or a bonus. */
  oneOff: number;
  /** Month the payment falls in, counting from 1. */
  oneOffMonth: number;
};

export type RunwayMonth = {
  month: number;
  income: number;
  spending: number;
  balance: number;
};

export type RunwayResult = {
  /** Months the cash lasts, with a part month as a fraction; undefined when it doesn't run out. */
  months?: number;
  /** What goes out beyond what comes in during the first month, leaving out the single payment. */
  burn: number;
  /** Balances month by month, ending with the month the cash runs out. */
  path: readonly RunwayMonth[];
};

/** Returns what comes in and goes out in a month, counting from 1. */
const flowIn = (input: RunwayInput, month: number) => ({
  income: input.income * (1 + input.growth / 100) ** (month - 1),
  spending: input.expenses + (month === input.oneOffMonth ? input.oneOff : 0),
});

/** Follows the bank balance month by month until it runs out. */
export const calculateRunway = (input: RunwayInput): RunwayResult => {
  const path: RunwayMonth[] = [];
  const burn = input.expenses - input.income;
  let balance = input.cash;
  for (let month = 1; month <= MAX_MONTHS; month++) {
    const { income, spending } = flowIn(input, month);
    const opening = balance;
    balance = opening + income - spending;
    path.push({ month, income, spending, balance });
    if (balance < -0.005) {
      return { months: month - 1 + opening / (spending - income), burn, path };
    }
  }
  return { burn, path };
};

/** Finds the monthly cut in spending that keeps the balance at zero or above for a number of months. */
export const cutNeeded = (input: RunwayInput, target: number): number => {
  let flow = input.cash;
  let cut = 0;
  for (let month = 1; month <= target; month++) {
    const { income, spending } = flowIn(input, month);
    flow += income - spending;
    cut = Math.max(cut, -flow / month);
  }
  return cut;
};
