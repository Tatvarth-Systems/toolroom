/** Returns the steady yearly growth, in percent, that turns one value into another. */
export const cagr = (start: number, end: number, years: number): number =>
  ((end / start) ** (1 / years) - 1) * 100;

export type ReturnAnswer = {
  putIn: number;
  gotBack: number;
  gain: number;
  /** Total return on everything put in, in percent. */
  roi: number;
  /** The same return as a steady yearly rate, in percent. */
  yearly: number;
};

/** Works out total and yearly return, counting costs as money put in and income as money got back. */
export const investmentReturn = (
  start: number,
  end: number,
  years: number,
  income = 0,
  costs = 0,
): ReturnAnswer => {
  const putIn = start + costs;
  const gotBack = end + income;
  const gain = gotBack - putIn;
  return {
    putIn,
    gotBack,
    gain,
    roi: (gain / putIn) * 100,
    yearly: cagr(putIn, gotBack, years),
  };
};

/** Grows a value at a steady yearly rate. */
export const valueAfter = (
  start: number,
  yearlyPercent: number,
  years: number,
): number => start * (1 + yearlyPercent / 100) ** years;

/** Finds how many years a value takes to reach a target; undefined when it never does. */
export const yearsToReach = (
  start: number,
  target: number,
  yearlyPercent: number,
): number | undefined => {
  if (target === start) return 0;
  const years = Math.log(target / start) / Math.log1p(yearlyPercent / 100);
  return Number.isFinite(years) && years > 0 ? years : undefined;
};
