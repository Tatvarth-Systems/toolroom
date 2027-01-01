/**
 * Leave paid out by central PSUs, and its tax-free part.
 *
 * Payment: Department of Public Enterprises memorandum of 3 August 2017 (300 days at most, a month
 * of 30 days). Tax: section 19, Table, Sl. No. 14 and sub-section (2)(f) of the Income-tax Act,
 * 2025, with the limit of notification 31/2023. Read on 30 December 2026.
 */
export const MOST_DAYS = 300;
export const MONTH_DAYS = 30;
export const TAX_FREE_LIMIT = 2_500_000;
/** Earned leave counted for the tax-free part, for each year of service. */
export const DAYS_PER_YEAR = 30;
/** Months of average pay in the second limit. */
export const PAY_MONTHS = 10;

/** Works out the payment; half-pay leave fills what earned leave leaves of the limit. */
export const leavePay = ({
  pay,
  earned,
  half,
  most,
}: {
  /** Basic pay and IDA of a month. */
  pay: number;
  earned: number;
  half: number;
  most: number;
}) => {
  const day = pay / MONTH_DAYS;
  const earnedDays = Math.min(earned, most);
  const halfDays = Math.min(half, most - earnedDays);
  const forEarned = Math.round(day * earnedDays);
  const forHalf = Math.round((day / 2) * halfDays);
  return {
    day,
    earnedDays,
    halfDays,
    lostDays: earned + half - earnedDays - halfDays,
    forEarned,
    forHalf,
    amount: forEarned + forHalf,
  };
};

/** Finds the tax-free part of leave paid out on retiring or leaving. */
export const taxFreeLeave = ({
  average,
  earnedDays,
  years,
  received,
  claimed,
}: {
  /** Average monthly pay of the last ten months. */
  average: number;
  /** Earned leave at credit, whether all of it is paid or not. */
  earnedDays: number;
  years: number;
  /** Paid for earned leave. */
  received: number;
  /** Tax-free amount used in earlier years. */
  claimed: number;
}) => {
  const limits = {
    leave: Math.round(
      (average / MONTH_DAYS) * Math.min(earnedDays, years * DAYS_PER_YEAR),
    ),
    months: Math.round(average * PAY_MONTHS),
    notified: Math.max(0, TAX_FREE_LIMIT - claimed),
    received,
  };
  return { limits, amount: Math.min(...Object.values(limits)) };
};
