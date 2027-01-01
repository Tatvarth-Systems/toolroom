/**
 * Purchase preference in Central Government and PSU tenders.
 *
 * Read on 30 December 2026: Public Procurement Policy for MSEs Order, 2012 (L1 + 15%, 25% of the
 * tender), Public Procurement (Preference to Make in India) Order, 2017 as revised on 19 July 2024,
 * para 3A (L1 + 20%, 50% of the quantity), and the Department of Expenditure's memorandum
 * F.1/4/2021-PPD of 18 May 2023, para 4(c), on applying both together. Read on 31 December 2026: annexure 34
 * of the Manual for Procurement of Goods, 2024, which works through several MSEs and a bidder with both rights.
 */
export const MSE_BAND = 15;
export const MSE_SHARE = 25;
export const LOCAL_BAND = 20;
export const LOCAL_SHARE = 50;

export type Bid = {
  id: string;
  /** Price of one unit with everything loaded. */
  price: number;
  isMse: boolean;
  isLocal: boolean;
  /** Has refused to come down to the L1 price. */
  refuses: boolean;
};

export type Reason = "l1" | "mse" | "local" | "balance";
export type Award = { id: string; quantity: number; reason: Reason };

/** Sorts bids by price; equal prices keep the order in which they were entered. */
export const rankBids = (bids: readonly Bid[]): Bid[] =>
  [...bids].sort((a, b) => a.price - b.price);

/** Whether a price lies within so many percent above the lowest one. */
export const isWithin = (price: number, lowest: number, band: number) =>
  price <= lowest * (1 + band / 100) + 1e-9;

/** Splits a tender between L1 and those who may match its price. */
export const awardTender = (
  bids: readonly Bid[],
  {
    quantity,
    isDivisible,
    isWhole,
  }: { quantity: number; isDivisible: boolean; isWhole: boolean },
): Award[] => {
  const [first, ...others] = rankBids(bids);
  if (!first) return [];
  const all = (id: string, reason: Reason) => [{ id, quantity, reason }];
  /** Bidders who may match and haven't refused, lowest first. */
  const matching = (band: number, is: (bid: Bid) => boolean) =>
    others.filter(
      (bid) =>
        is(bid) && !bid.refuses && isWithin(bid.price, first.price, band),
    );
  const mses = matching(MSE_BAND, ({ isMse }) => isMse);
  const locals = matching(LOCAL_BAND, ({ isLocal }) => isLocal);
  if (first.isMse && first.isLocal) return all(first.id, "l1");

  if (!isDivisible) {
    const both = mses.find(({ isLocal }) => isLocal);
    if (both) return all(both.id, "mse");
    if (first.isMse || first.isLocal) return all(first.id, "l1");
    if (mses[0]) return all(mses[0].id, "mse");
    return locals[0] ? all(locals[0].id, "local") : all(first.id, "l1");
  }

  /** Rounds a share up to whole units, as the memorandum's example does. */
  const share = (amount: number) =>
    isWhole ? Math.ceil(amount - 1e-9) : amount;
  const awards: Award[] = [];
  let left = quantity;
  /** Books a quantity for one bidder. */
  const give = (id: string, amount: number, reason: Reason) => {
    const given = Math.min(amount, left);
    if (given > 0) awards.push({ id, quantity: given, reason });
    left -= given;
  };
  if (!first.isMse && mses.length) {
    // Every bid here is for the full quantity, so a proportionate share is an equal one. Each is rounded up,
    // as in the manual: 25 pieces for two are 13 each. Once the quarter is reached, nobody else gets more.
    const quarter = (quantity * MSE_SHARE) / 100;
    for (const { id } of mses)
      if (quantity - left < quarter - 1e-9)
        give(id, share(quarter / mses.length), "mse");
  }
  if (!first.isLocal && locals[0])
    give(locals[0].id, share((left * LOCAL_SHARE) / 100), "local");
  give(first.id, left, awards.length ? "balance" : "l1");
  return awards;
};
