export type OfferKind = "percent" | "amount";

export type Offer = {
  kind: OfferKind;
  value: number;
  /** Most a percentage offer can take off, as in "up to ₹150". */
  cap?: number;
};

export type OfferStep = {
  offer: Offer;
  before: number;
  off: number;
  after: number;
  capped: boolean;
};

export type DiscountAnswer = {
  steps: OfferStep[];
  /** Price after every offer, before tax. */
  price: number;
  tax: number;
  total: number;
  saved: number;
  /** All the offers together as one percentage. */
  percentOff: number;
};

/** Applies offers one after another, each to the price the last one left, then adds tax. */
export const applyOffers = (
  original: number,
  offers: readonly Offer[],
  taxPercent = 0,
): DiscountAnswer => {
  const steps: OfferStep[] = [];
  let price = original;
  for (const offer of offers) {
    const wanted =
      offer.kind === "percent" ? (price * offer.value) / 100 : offer.value;
    const capped =
      offer.kind === "percent" && offer.cap !== undefined && wanted > offer.cap;
    const off = Math.min(capped ? (offer.cap ?? wanted) : wanted, price);
    steps.push({ offer, before: price, off, after: price - off, capped });
    price -= off;
  }
  const tax = (price * taxPercent) / 100;
  return {
    steps,
    price,
    tax,
    total: price + tax,
    saved: original - price,
    percentOff: ((original - price) / original) * 100,
  };
};
