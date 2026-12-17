export type BreakEvenInput = {
  /** Costs per month that don't change with sales, such as rent and salaries. */
  fixedCosts: number;
  /** Selling price of one unit, before GST. */
  price: number;
  /** Cost that comes with each unit sold, such as stock and packing. */
  variableCost: number;
  /** Profit wanted per month on top of covering costs. */
  targetProfit: number;
  /** Days the business is open each month, for a per-day figure. */
  workingDays: number;
};

export type BreakEvenResult = {
  /** What each sale leaves towards fixed costs and profit. */
  contribution: number;
  /** Contribution as a percentage of the price. */
  contributionMargin: number;
  /** Units to sell per month to cover every cost, rounded up to a whole unit. */
  units: number;
  /** Sales value at that many units. */
  revenue: number;
  unitsPerDay: number;
  /** Units to sell per month to also earn the target profit. */
  targetUnits: number;
  targetRevenue: number;
};

/** Rounds units up to a whole sale, ignoring float dust such as 100.00000000000001. */
const wholeUnits = (units: number): number =>
  Math.max(0, Math.ceil(units - 1e-9));

/** Finds the monthly break-even point, or undefined when each sale loses money (or earns nothing) so it can never break even. */
export const calculateBreakEven = (
  input: BreakEvenInput,
): BreakEvenResult | undefined => {
  const contribution = input.price - input.variableCost;
  if (contribution <= 0) return undefined;
  const units = wholeUnits(input.fixedCosts / contribution);
  const targetUnits = wholeUnits(
    (input.fixedCosts + input.targetProfit) / contribution,
  );
  return {
    contribution,
    contributionMargin: (contribution / input.price) * 100,
    units,
    revenue: units * input.price,
    unitsPerDay: wholeUnits(units / input.workingDays),
    targetUnits,
    targetRevenue: targetUnits * input.price,
  };
};

/** Returns sales value, total cost and profit (negative for a loss) at a given number of units. */
export const profitAt = (
  units: number,
  input: Pick<BreakEvenInput, "fixedCosts" | "price" | "variableCost">,
): { revenue: number; cost: number; profit: number } => {
  const revenue = units * input.price;
  const cost = input.fixedCosts + units * input.variableCost;
  return { revenue, cost, profit: revenue - cost };
};

/** Returns evenly spaced axis values from 0 to a tidy maximum, in steps that are round numbers themselves. */
export const axisTicks = (max: number): number[] => {
  const lead = max / 10 ** Math.floor(Math.log10(max) + 1e-9);
  const divisions = lead < 2.25 ? 4 : 5;
  return Array.from({ length: divisions + 1 }, (_, i) => (max * i) / divisions);
};

/** Rounds up to a tidy axis maximum (1, 2, 2.5 or 5 times a power of ten). */
export const niceCeil = (value: number): number => {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * power >= value * (1 - 1e-9));
  return (step ?? 10) * power;
};
