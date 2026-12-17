/** GST on advertising bills, in percent. */
export const AD_GST = 18;

export type AdInput = {
  spend?: number;
  impressions?: number;
  clicks?: number;
  orders?: number;
  /** Sales from the ads, before GST. */
  sales?: number;
  /** Profit on sales before ad costs, in percent. */
  margin?: number;
  /** Adds GST to the spend, for businesses that can't claim it back. */
  addGst: boolean;
};

export type AdResult = {
  /** Spend, with GST when that is a real cost. */
  cost?: number;
  /** Cost of 1,000 views. */
  cpm?: number;
  /** Clicks as a share of views, in percent. */
  ctr?: number;
  cpc?: number;
  /** Orders or leads as a share of clicks, in percent. */
  conversionRate?: number;
  cpa?: number;
  /** Sales for each rupee spent. */
  roas?: number;
  averageOrder?: number;
  /** ROAS at which the ads only pay for themselves. */
  breakEvenRoas?: number;
  /** Most that can be paid for an order without a loss. */
  breakEvenCpa?: number;
  profit?: number;
};

/** Divides two figures, or gives nothing when either is missing or the divisor is zero. */
const ratio = (top: number | undefined, bottom: number | undefined) =>
  top === undefined || !bottom ? undefined : top / bottom;

/** Multiplies a figure that may be missing. */
const times = (value: number | undefined, by: number) =>
  value === undefined ? undefined : value * by;

/** Works out every measure the given figures allow and leaves the rest undefined. */
export const calculateAds = (input: AdInput): AdResult => {
  const { impressions, clicks, orders, sales, margin } = input;
  const cost = times(input.spend, input.addGst ? 1 + AD_GST / 100 : 1);
  const averageOrder = ratio(sales, orders);
  return {
    cost,
    cpm: times(ratio(cost, impressions), 1000),
    ctr: times(ratio(clicks, impressions), 100),
    cpc: ratio(cost, clicks),
    conversionRate: times(ratio(orders, clicks), 100),
    cpa: ratio(cost, orders),
    roas: ratio(sales, cost),
    averageOrder,
    breakEvenRoas: ratio(100, margin),
    breakEvenCpa:
      averageOrder === undefined || margin === undefined
        ? undefined
        : (averageOrder * margin) / 100,
    profit:
      sales === undefined || margin === undefined || cost === undefined
        ? undefined
        : (sales * margin) / 100 - cost,
  };
};

export type PlanInput = {
  budget: number;
  cpc: number;
  /** Clicks that turn into orders, in percent. */
  conversionRate: number;
  orderValue: number;
};

/** Estimates what a budget could bring and returns it in the form calculateAds reads. */
export const planBudget = ({
  budget,
  cpc,
  conversionRate,
  orderValue,
}: PlanInput) => {
  const clicks = budget / cpc;
  const orders = (clicks * conversionRate) / 100;
  return { spend: budget, clicks, orders, sales: orders * orderValue };
};
