/** Returns what something costs after some years of steady inflation. */
export const futureCost = (
  price: number,
  inflationPercent: number,
  years: number,
): number => price * (1 + inflationPercent / 100) ** years;

/** Returns what a future amount would buy at today's prices. */
export const todaysWorth = (
  amount: number,
  inflationPercent: number,
  years: number,
): number => amount / (1 + inflationPercent / 100) ** years;

/** Returns the growth in buying power, in percent, left after inflation. */
export const realReturn = (
  returnPercent: number,
  inflationPercent: number,
): number =>
  ((1 + returnPercent / 100) / (1 + inflationPercent / 100) - 1) * 100;

/** Returns the years in which prices double at a steady rate. */
export const yearsToDouble = (inflationPercent: number): number =>
  Math.log(2) / Math.log1p(inflationPercent / 100);
