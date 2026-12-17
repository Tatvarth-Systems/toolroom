/** GST marketplaces and couriers add to their own fees, in percent. */
export const FEE_GST = 18;

/** GST a marketplace collects and deposits for the seller (Notification 15/2024-Central Tax), in percent. */
export const TCS_RATE = 0.5;

/** Income tax a marketplace deducts (section 393(1), Sl. No. 8(v), Income-tax Act 2025), in percent. */
export const TDS_RATE = 0.1;

export type SellerInput = {
  /** What the customer pays, with GST. */
  price: number;
  gstRate: number;
  /** Cost of the product, before GST if it is claimed back. */
  productCost: number;
  packing: number;
  /** Commission and payment fee together, in percent of the price. */
  percentFees: number;
  /** Closing or fixed fee on each order. */
  fixedFee: number;
  shipping: number;
  /** Ad spend divided by orders. */
  ads: number;
  /** Orders that come back, in percent. */
  returnRate: number;
  /** Cost of bringing one order back. */
  returnShipping: number;
  /** Returned goods that can't be sold again, in percent. */
  damaged: number;
  /** Whether GST on fees is claimed back. */
  claimsGst: boolean;
};

export type SellerResult = {
  /** Price before GST, on a delivered order. */
  net: number;
  /** Averages over every order sent, returned ones included. */
  perOrder: {
    sales: number;
    product: number;
    packing: number;
    fees: number;
    shipping: number;
    ads: number;
    /** Return shipping and goods written off. */
    returns: number;
    profit: number;
  };
  /** Profit as a share of sales before GST; undefined when every order comes back. */
  margin?: number;
  /** Lowest price with GST that makes no loss; undefined when percentage fees eat any price. */
  breakEvenPrice?: number;
  payout: {
    fees: number;
    feeGst: number;
    tcs: number;
    tds: number;
    paid: number;
  };
};

/**
 * Averages profit over all orders sent. On a return, the percentage fees come back with the refund,
 * while the fixed fee, forward shipping, packing and ads are lost.
 */
export const calculateSeller = (input: SellerInput): SellerResult => {
  const kept = 1 - input.returnRate / 100;
  const returned = 1 - kept;
  const feeLoad = input.claimsGst ? 1 : 1 + FEE_GST / 100;
  const net = input.price / (1 + input.gstRate / 100);

  const sales = kept * net;
  const product = kept * input.productCost;
  const percentFee = (input.price * input.percentFees) / 100;
  const fees = (kept * percentFee + input.fixedFee) * feeLoad;
  const shipping = input.shipping * feeLoad;
  const ads = input.ads * feeLoad;
  const returns =
    returned *
    (input.returnShipping * feeLoad +
      (input.productCost * input.damaged) / 100);
  const profit =
    sales - product - input.packing - fees - shipping - ads - returns;

  // Every cost that stays the same whatever the price, over what each rupee of price leaves.
  const flatCosts =
    product +
    input.packing +
    input.fixedFee * feeLoad +
    shipping +
    ads +
    returns;
  const keptPerRupee =
    kept *
    (1 / (1 + input.gstRate / 100) - (input.percentFees / 100) * feeLoad);

  const billed = percentFee + input.fixedFee + input.shipping;
  const feeGst = (billed * FEE_GST) / 100;
  const tcs = input.gstRate > 0 ? (net * TCS_RATE) / 100 : 0;
  const tds = (net * TDS_RATE) / 100;

  return {
    net,
    perOrder: {
      sales,
      product,
      packing: input.packing,
      fees,
      shipping,
      ads,
      returns,
      profit,
    },
    margin: sales > 0 ? (profit / sales) * 100 : undefined,
    breakEvenPrice: keptPerRupee > 1e-9 ? flatCosts / keptPerRupee : undefined,
    payout: {
      fees: billed,
      feeGst,
      tcs,
      tds,
      paid: input.price - billed - feeGst - tcs - tds,
    },
  };
};
