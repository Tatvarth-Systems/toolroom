/**
 * Weekly pay that counts, by the date the job ends and by nation. Source: GOV.UK's redundancy pay
 * calculator, checked 29 December 2026.
 */
export const LIMITS = [
  {
    value: "2026",
    label: "From 6 April 2026",
    britain: 751,
    northernIreland: 783,
  },
  {
    value: "2025",
    label: "6 April 2025 to 5 April 2026",
    britain: 719,
    northernIreland: 749,
  },
] as const;

export type LimitYear = (typeof LIMITS)[number]["value"];

/** Most years of service that count. */
export const MAX_YEARS = 20;
/** Years of service needed for statutory redundancy pay. */
export const MIN_YEARS = 2;
/** Redundancy pay up to this is free of tax. */
export const TAX_FREE = 30_000;

export type RedundancyInput = {
  /** Age when the job ends. */
  age: number;
  /** Full years in the job. */
  years: number;
  /** Average pay for a week before tax. */
  weeklyPay: number;
  northernIreland: boolean;
  limitYear: LimitYear;
  /** Everything the employer pays for redundancy, when that is more than the legal minimum. */
  offer?: number;
};

export type RedundancyResult = {
  eligible: boolean;
  /** Years that count in each age group. */
  younger: number;
  middle: number;
  older: number;
  /** Weeks of pay they add up to. */
  weeks: number;
  limit: number;
  countedPay: number;
  statutory: number;
  /** Legal minimum notice, in weeks. */
  noticeWeeks: number;
  noticePay: number;
  /** Redundancy pay in total: the offer, or the legal minimum if that is more. */
  redundancy: number;
  /** Part of it above the tax-free amount. */
  taxed: number;
};

/** Works out statutory redundancy pay, counting full years backwards from the day the job ends. */
export const calculateRedundancy = ({
  age,
  years,
  weeklyPay,
  northernIreland,
  limitYear,
  offer = 0,
}: RedundancyInput): RedundancyResult => {
  const counted = Math.min(Math.floor(years), MAX_YEARS);
  // A year counts at the higher rate only when all of it was at that age.
  const older = Math.min(counted, Math.max(0, age - 41));
  const middle = Math.min(counted - older, Math.max(0, Math.min(age, 41) - 22));
  const younger = counted - older - middle;
  const weeks = older * 1.5 + middle + younger * 0.5;
  const row = LIMITS.find(({ value }) => value === limitYear) ?? LIMITS[0];
  const limit = northernIreland ? row.northernIreland : row.britain;
  const countedPay = Math.min(weeklyPay, limit);
  const eligible = years >= MIN_YEARS;
  const statutory = eligible ? weeks * countedPay : 0;
  const noticeWeeks = Math.min(12, Math.max(1, Math.floor(years)));
  const redundancy = Math.max(statutory, offer);
  return {
    eligible,
    younger,
    middle,
    older,
    weeks,
    limit,
    countedPay,
    statutory,
    noticeWeeks,
    noticePay: noticeWeeks * weeklyPay,
    redundancy,
    taxed: Math.max(0, redundancy - TAX_FREE),
  };
};
