/** How customers pay: now and then, or every month until they leave. */
export type Buying =
  | {
      kind: "repeat";
      orderValue: number;
      ordersPerYear: number;
      /** Years a customer keeps buying. */
      years: number;
    }
  | {
      kind: "subscription";
      monthlyFee: number;
      /** Customers who leave each month, in percent. */
      churn: number;
    };

export type LtvInput = {
  buying: Buying;
  /** Profit on sales before marketing, in percent. */
  margin: number;
  /** Marketing and sales spend in a period, and the new customers it won. */
  spend?: number;
  newCustomers?: number;
};

export type LtvResult = {
  /** Gross profit from one customer in a month. */
  monthlyProfit: number;
  /** Months a customer stays on average. */
  lifetimeMonths: number;
  /** Sales to one customer over their whole time. */
  lifetimeSales: number;
  ltv: number;
  cac?: number;
  ratio?: number;
  /** Months of profit needed to earn back the cost of winning a customer. */
  paybackMonths?: number;
};

/** Works out what a customer is worth in gross profit and compares it with the cost of winning one. */
export const calculateLtv = ({
  buying,
  margin,
  spend,
  newCustomers,
}: LtvInput): LtvResult => {
  const monthlySales =
    buying.kind === "repeat"
      ? (buying.orderValue * buying.ordersPerYear) / 12
      : buying.monthlyFee;
  const lifetimeMonths =
    buying.kind === "repeat" ? buying.years * 12 : 100 / buying.churn;
  const monthlyProfit = (monthlySales * margin) / 100;
  const ltv = monthlyProfit * lifetimeMonths;
  const cac =
    spend !== undefined && newCustomers ? spend / newCustomers : undefined;
  return {
    monthlyProfit,
    lifetimeMonths,
    lifetimeSales: monthlySales * lifetimeMonths,
    ltv,
    cac,
    ratio: cac ? ltv / cac : undefined,
    paybackMonths:
      cac !== undefined && monthlyProfit > 0 ? cac / monthlyProfit : undefined,
  };
};
