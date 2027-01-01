import { roundTo } from "@/lib/money";

/** GST deducted at source by PSUs, percent of the value before GST (section 51, CGST Act). */
export const GST_TDS = 2;
/** GST is deducted at source only when the whole contract is above this, before GST. */
export const GST_TDS_ABOVE = 250_000;
/** Construction workers' cess, percent (S.O. 2322(E) of 8 May 2026 under the Code on Social Security, 2020). */
export const LABOUR_CESS = 1;
/** Usual share of each bill held back, from the Manual for Procurement of Works, 2025. */
export const RETENTION = 5;

export type Bill = {
  /** Value of all work done so far, before GST. */
  toDate: number;
  /** Value paid for in earlier bills, before GST. */
  earlier: number;
  gst: number;
  retention: number;
  /** The most that may be held back over the whole contract. */
  retentionLimit?: number;
  /** Held back in earlier bills. */
  retained: number;
  incomeTax: number;
  hasGstTds: boolean;
  cess: "none" | "value" | "gross";
  advance: number;
  damages: number;
  other: number;
};

/** Works out what a running bill pays after every deduction. */
export const payBill = (bill: Bill) => {
  const value = roundTo(bill.toDate - bill.earlier);
  const gst = roundTo((value * bill.gst) / 100);
  const gross = roundTo(value + gst);
  const room =
    bill.retentionLimit === undefined
      ? Infinity
      : Math.max(0, bill.retentionLimit - bill.retained);
  const retention = roundTo(Math.min((value * bill.retention) / 100, room));
  const incomeTax = roundTo((value * bill.incomeTax) / 100);
  const gstTds = bill.hasGstTds ? roundTo((value * GST_TDS) / 100) : 0;
  const cessBase = { none: 0, value, gross }[bill.cess];
  const cess = roundTo((cessBase * LABOUR_CESS) / 100);
  const deducted = roundTo(
    retention +
      incomeTax +
      gstTds +
      cess +
      bill.advance +
      bill.damages +
      bill.other,
  );
  return {
    value,
    gst,
    gross,
    retention,
    isRetentionFull:
      bill.retention > 0 && room <= (value * bill.retention) / 100,
    incomeTax,
    gstTds,
    cess,
    deducted,
    net: roundTo(gross - deducted),
    /** Comes back to the contractor later: held money and tax credits. */
    returns: roundTo(retention + incomeTax + gstTds),
  };
};
