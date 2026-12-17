/** How the offer is worded: percent off, rupees off, or free units with each purchase. */
export type Offer =
  | { kind: "percent"; percent: number }
  | { kind: "amount"; amount: number }
  | { kind: "free"; buy: number; free: number };

export type DiscountInput = {
  /** Usual price of one unit; holds GST when `gstRate` is above 0. */
  price: number;
  /** Cost of one unit, before GST. */
  cost: number;
  /** GST inside the price, in percent; 0 when the price is before GST. */
  gstRate: number;
  offer: Offer;
  /** Units sold in a usual month without the offer. */
  units?: number;
};

export type DiscountResult = {
  /** The offer as a percentage off the usual price. */
  discount: number;
  /** Average price the customer pays for one unit under the offer. */
  offerPrice: number;
  /** Usual and offer prices before GST. */
  netBefore: number;
  netAfter: number;
  profitBefore: number;
  profitAfter: number;
  marginBefore: number;
  /** Undefined when the offer price is zero. */
  marginAfter?: number;
  /** Extra units needed to earn the same total profit, in percent; undefined when no volume is enough. */
  extraPercent?: number;
  /** Units needed in all, rounded up; undefined without usual sales or when no volume is enough. */
  unitsNeeded?: number;
};

/** Turns an offer into the share of the price given away, from 0 to 1. */
export const offerShare = (offer: Offer, price: number): number => {
  if (offer.kind === "percent") return offer.percent / 100;
  if (offer.kind === "amount") return offer.amount / price;
  return offer.free / (offer.buy + offer.free);
};

/** Compares profit with and without an offer, or returns undefined when there is no usual profit to protect. */
export const calculateDiscount = (
  input: DiscountInput,
): DiscountResult | undefined => {
  const { price, cost, gstRate, offer, units } = input;
  const divisor = 1 + gstRate / 100;
  const share = offerShare(offer, price);
  const offerPrice = price * (1 - share);
  const netBefore = price / divisor;
  const netAfter = offerPrice / divisor;
  const profitBefore = netBefore - cost;
  const profitAfter = netAfter - cost;
  if (profitBefore <= 0) return undefined;
  // A paisa or less of profit left counts as none, so float dust can't promise a billion sales.
  const ratio = profitAfter > 0.005 ? profitBefore / profitAfter : undefined;
  return {
    discount: share * 100,
    offerPrice,
    netBefore,
    netAfter,
    profitBefore,
    profitAfter,
    marginBefore: (profitBefore / netBefore) * 100,
    marginAfter: netAfter > 0 ? (profitAfter / netAfter) * 100 : undefined,
    extraPercent: ratio === undefined ? undefined : (ratio - 1) * 100,
    unitsNeeded:
      ratio === undefined || units === undefined
        ? undefined
        : Math.ceil(units * ratio - 1e-9),
  };
};
