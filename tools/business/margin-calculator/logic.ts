/** Which two figures the visitor knows; the calculator works out the rest. */
export type MarginMode =
  "cost-price" | "cost-margin" | "cost-markup" | "price-margin";

export type MarginInput = {
  mode: MarginMode;
  /** Cost per unit, before GST. */
  cost?: number;
  /** Selling price per unit; holds GST when `priceIncludesGst` is set. */
  price?: number;
  /** Profit as a percentage of the selling price. */
  margin?: number;
  /** Profit as a percentage of the cost. */
  markup?: number;
  gstRate: number;
  priceIncludesGst: boolean;
  quantity: number;
};

export type MarginResult = {
  cost: number;
  /** Selling price before GST, which is what the business keeps. */
  netPrice: number;
  /** GST collected on one unit. */
  gst: number;
  /** What the customer pays for one unit. */
  grossPrice: number;
  profit: number;
  /** Undefined when the price is zero. */
  margin?: number;
  /** Undefined when the cost is zero. */
  markup?: number;
  totalProfit: number;
  totalSales: number;
};

/** Converts a margin (share of price) into the markup (share of cost) that gives the same price. */
export const marginToMarkup = (margin: number): number =>
  (margin / (100 - margin)) * 100;

/** Converts a markup (share of cost) into the margin (share of price) it produces. */
export const markupToMargin = (markup: number): number =>
  (markup / (100 + markup)) * 100;

/** Finds the cost and pre-GST price from whichever two figures are known, or undefined if one is missing. */
const solveCostAndPrice = (
  input: MarginInput,
): { cost: number; netPrice: number } | undefined => {
  const { mode, cost, price, margin, markup } = input;
  const divisor = input.priceIncludesGst ? 1 + input.gstRate / 100 : 1;

  if (mode === "cost-price" && cost !== undefined && price !== undefined) {
    return { cost, netPrice: price / divisor };
  }
  if (mode === "cost-margin" && cost !== undefined && margin !== undefined) {
    return margin < 100
      ? { cost, netPrice: cost / (1 - margin / 100) }
      : undefined;
  }
  if (mode === "cost-markup" && cost !== undefined && markup !== undefined) {
    return { cost, netPrice: cost * (1 + markup / 100) };
  }
  if (mode === "price-margin" && price !== undefined && margin !== undefined) {
    const netPrice = price / divisor;
    return { cost: netPrice * (1 - margin / 100), netPrice };
  }
  return undefined;
};

/** Works out profit, margin and markup per unit and in total; undefined until the needed figures are filled in. */
export const calculateMargin = (
  input: MarginInput,
): MarginResult | undefined => {
  const solved = solveCostAndPrice(input);
  if (!solved) return undefined;
  const { cost, netPrice } = solved;
  const profit = netPrice - cost;
  const gst = (netPrice * input.gstRate) / 100;
  return {
    cost,
    netPrice,
    gst,
    grossPrice: netPrice + gst,
    profit,
    margin: netPrice > 0 ? (profit / netPrice) * 100 : undefined,
    markup: cost > 0 ? (profit / cost) * 100 : undefined,
    totalProfit: profit * input.quantity,
    totalSales: netPrice * input.quantity,
  };
};
