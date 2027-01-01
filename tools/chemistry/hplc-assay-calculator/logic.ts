/** A solution made from a weighed or measured amount, with one further dilution if there is one. */
export type Solution = {
  /** Weight in mg, or volume in mL for a liquid sample. */
  amount: number;
  /** Volume of the first flask in mL. */
  flask: number;
  /** Volume taken from the first flask, and the flask it went into, in mL. */
  taken?: number;
  into?: number;
};

/** Returns the strength of the solution that was injected: amount per mL. */
export const strengthOf = ({ amount, flask, taken, into }: Solution): number =>
  (amount / flask) * (taken && into ? taken / into : 1);

/** Returns the strength of the active substance in the standard, in mg per mL, from its purity in percent and any water in it. */
export const standardStrength = (
  solution: Solution,
  purity: number,
  water = 0,
): number => strengthOf(solution) * (purity / 100) * (1 - water / 100);

/**
 * Returns mg of active substance in each mg (or mL) of sample, by the external standard method:
 * (sample area ÷ standard area) × standard strength ÷ sample strength.
 */
export const contentOf = (
  sampleArea: number,
  standardArea: number,
  standard: number,
  sample: Solution,
): number => ((sampleArea / standardArea) * standard) / strengthOf(sample);

/** Turns a result on the sample as it is into one on the dried or anhydrous basis. */
export const onDriedBasis = (asIs: number, loss: number): number =>
  (asIs * 100) / (100 - loss);

/** Rounds a result to as many decimals as the limit was typed with, as it is before it is compared. */
export const roundLike = (value: number, limit: string): number => {
  const places = /\.(\d*)\D*$/.exec(limit.trim())?.[1].length ?? 0;
  // The tiny margin lifts halves such as 1.005, which are stored a hair too low.
  return Number((value * (1 + 1e-12)).toFixed(Math.min(places, 20)));
};
