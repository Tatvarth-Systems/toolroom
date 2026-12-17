/** TDS on commission or brokerage (section 393(1), Sl. No. 1(ii), Income-tax Act 2025), in percent. */
export const COMMISSION_TDS = 2;

/** No TDS is due until a payer's commission to one person passes this in a tax year. */
export const COMMISSION_TDS_LIMIT = 20_000;

/** Whether each slab's rate covers only the sales inside it, or the slab reached sets the rate for all sales. */
export type SlabMethod = "portion" | "whole";

/** One slab: sales up to a limit, at a rate in percent. The last slab has no limit. */
export type Slab = { upTo: number; rate: number };

export type SlabShare = {
  from: number;
  to: number;
  rate: number;
  sales: number;
  commission: number;
};

export type CommissionResult = {
  commission: number;
  /** Commission as a share of all sales, in percent; 0 when there are no sales. */
  effectiveRate: number;
  shares: readonly SlabShare[];
};

/** Says whether slab limits rise from one to the next, as they must. */
export const slabsRise = (slabs: readonly Slab[]): boolean =>
  slabs.every(
    (slab, index) => index === 0 || slab.upTo > slabs[index - 1].upTo,
  );

/** Works out commission on sales. Sales exactly at a limit belong to the slab below it. */
export const calculateCommission = (
  sales: number,
  slabs: readonly Slab[],
  method: SlabMethod,
): CommissionResult => {
  const bounds = slabs.map((slab, index) => ({
    ...slab,
    from: index === 0 ? 0 : slabs[index - 1].upTo,
  }));
  const shares: SlabShare[] = bounds
    .filter((slab) => sales > slab.from)
    .map(({ from, upTo, rate }) => {
      const to = Math.min(sales, upTo);
      return {
        from,
        to,
        rate,
        sales: to - from,
        commission: ((to - from) * rate) / 100,
      };
    });
  const reached = shares.at(-1);
  const used =
    method === "whole" && reached
      ? [
          {
            ...reached,
            from: 0,
            sales,
            commission: (sales * reached.rate) / 100,
          },
        ]
      : shares;
  const commission = used.reduce((total, share) => total + share.commission, 0);
  return {
    commission,
    effectiveRate: sales > 0 ? (commission / sales) * 100 : 0,
    shares: used,
  };
};
