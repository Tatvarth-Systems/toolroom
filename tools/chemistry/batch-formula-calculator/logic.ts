export type Ingredient = {
  name: string;
  /** Share of the formula in percent or parts; undefined for the one that fills the batch up. */
  share?: number;
  /** Purity or active content in percent. */
  purity: number;
  /** Price for each kg as bought. */
  price?: number;
};

export type Line = {
  name: string;
  /** Share of the finished batch in percent, as the pure substance. */
  percent: number;
  /** Pure substance in the batch, in kg. */
  pure: number;
  /** What to weigh in, in kg. */
  weigh: number;
  cost?: number;
};

export type Batch = {
  lines: Line[];
  /** Everything weighed in, in kg. */
  total: number;
  /** Cost of the ingredients that have a price. */
  cost: number;
  /** Ingredients without a price. */
  unpriced: number;
};

/**
 * Scales a formula to a batch in kg. In percent, one ingredient without a share makes up the rest and
 * takes back what impure ingredients bring along. In parts, the shares are divided by their sum.
 * Returns a message when the formula can't be made.
 */
export const planBatch = (
  ingredients: readonly Ingredient[],
  size: number,
  basis: "percent" | "parts",
): Batch | string => {
  const fillers = ingredients.filter(({ share }) => share === undefined);
  if (fillers.length > 1)
    return "Only one ingredient can be left blank to fill up the batch";
  if (basis === "parts" && fillers.length)
    return "Give each ingredient its parts, or switch to percent";
  const sum = ingredients.reduce((total, { share = 0 }) => total + share, 0);
  if (basis === "percent" && sum > 100 + 1e-6)
    return "The shares add up to more than 100%";
  const whole = basis === "percent" ? 100 : sum;
  if (!whole) return "Enter the shares";
  const lines = ingredients.map(({ name, share = 0, purity, price }) => {
    const pure = (size * share) / whole;
    const weigh = (pure * 100) / purity;
    return {
      name,
      percent: (share * 100) / whole,
      pure,
      weigh,
      cost: price === undefined ? undefined : weigh * price,
    };
  });
  const position = ingredients.findIndex(({ share }) => share === undefined);
  if (position >= 0) {
    const others = lines.reduce((total, { weigh }) => total + weigh, 0);
    const rest = size - others;
    if (rest < -1e-9)
      return "The impure ingredients leave no room: the batch would be too heavy";
    const { price } = ingredients[position];
    lines[position] = {
      name: ingredients[position].name,
      percent: 100 - sum,
      pure: (size * (100 - sum)) / 100,
      weigh: Math.max(0, rest),
      cost: price === undefined ? undefined : Math.max(0, rest) * price,
    };
  }
  return {
    lines,
    total: lines.reduce((total, { weigh }) => total + weigh, 0),
    cost: lines.reduce((total, { cost = 0 }) => total + cost, 0),
    unpriced: lines.filter(({ cost }) => cost === undefined).length,
  };
};
