export type Nozzle = {
  product: string;
  opening: number;
  closing: number;
  /** Litres pumped for testing and poured back. */
  testing: number;
  /** Meter when the price changed; missing when it didn't. */
  change?: number;
};

export type Price = { before: number; after?: number };

/** Works out the litres of one nozzle and what they cost, at one price or at two. */
export const nozzleSale = (
  { opening, closing, testing, change }: Nozzle,
  { before, after }: Price,
) => {
  const sold = closing - opening - testing;
  if (change === undefined || after === undefined)
    return { sold, amount: sold * before };
  // Testing is done before the shift starts selling, so it comes off the first price.
  return {
    sold,
    amount: (change - opening - testing) * before + (closing - change) * after,
  };
};

/** Adds up nozzles by product. */
export const totalSales = (
  nozzles: readonly Nozzle[],
  prices: Readonly<Record<string, Price>>,
) => {
  const products: Record<string, { sold: number; amount: number }> = {};
  let amount = 0;
  for (const nozzle of nozzles) {
    const sale = nozzleSale(nozzle, prices[nozzle.product]);
    const sum = (products[nozzle.product] ??= { sold: 0, amount: 0 });
    sum.sold += sale.sold;
    sum.amount += sale.amount;
    amount += sale.amount;
  }
  return { products, amount };
};
