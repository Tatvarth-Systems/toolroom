import { addMonths, type DayNumber } from "@/lib/dates";

/**
 * Rules of Article 51 of Federal Decree-Law No. 33 of 2021, for full-time and part-time workers from
 * abroad. Source: the government portal u.ae (page of 23 December 2026), checked 29 December 2026.
 * The day's wage, a thirtieth of the month, is common practice; u.ae doesn't name a divisor.
 */
export const RULES = {
  /** Days of basic pay for each of the first years, and for each year after them. */
  firstDays: 21,
  firstYears: 5,
  laterDays: 30,
  daysInMonth: 30,
  /** The most a gratuity can be, in months of basic pay. */
  capMonths: 24,
  /** Days in which the employer must pay after the contract ends. */
  payWithin: 14,
} as const;

export type GratuityInput = {
  /** Last monthly basic salary, for full-time work. */
  basic: number;
  start: DayNumber;
  /** Last day of work, which counts as service. */
  end: DayNumber;
  unpaidDays: number;
  /** Contract hours as a percentage of full-time hours. */
  hoursPercent: number;
  /** Money the worker owes the employer. */
  owed: number;
};

export type Service = {
  /** Full years that count. */
  years: number;
  /** Days on top of the full years. */
  days: number;
  /** Both together, as a number of years. */
  total: number;
};

export type GratuityResult = {
  service: Service;
  eligible: boolean;
  dailyPay: number;
  /** Service in the first 5 years and after them. */
  first: number;
  later: number;
  daysOfPay: number;
  beforeCap: number;
  cap: number;
  gratuity: number;
  /** After what the worker owes; can't fall below zero. */
  payable: number;
  /** What the current year of service adds each month. */
  perMonth: number;
};

/** Counts service as full years and days, leaving out unpaid days. */
export const countService = (
  start: DayNumber,
  end: DayNumber,
  unpaidDays: number,
): Service => {
  // Unpaid days push the start forward, so a full year stays a full year.
  const from = start + unpaidDays;
  const after = end + 1;
  if (after <= from) return { years: 0, days: 0, total: 0 };
  let years = Math.floor((after - from) / 366);
  while (addMonths(from, (years + 1) * 12) <= after) years += 1;
  const days = after - addMonths(from, years * 12);
  return { years, days, total: years + days / 365 };
};

/** Works out the end-of-service gratuity. */
export const calculateGratuity = ({
  basic,
  start,
  end,
  unpaidDays,
  hoursPercent,
  owed,
}: GratuityInput): GratuityResult => {
  const service = countService(start, end, unpaidDays);
  const share = hoursPercent / 100;
  const dailyPay = basic / RULES.daysInMonth;
  const eligible = service.years >= 1;
  const first = Math.min(service.total, RULES.firstYears);
  const later = Math.max(0, service.total - RULES.firstYears);
  const daysOfPay = first * RULES.firstDays + later * RULES.laterDays;
  const beforeCap = eligible ? daysOfPay * dailyPay * share : 0;
  const cap = basic * RULES.capMonths * share;
  const gratuity = Math.min(beforeCap, cap);
  const yearDays =
    service.total < RULES.firstYears ? RULES.firstDays : RULES.laterDays;
  return {
    service,
    eligible,
    dailyPay,
    first,
    later,
    daysOfPay,
    beforeCap,
    cap,
    gratuity,
    payable: Math.max(0, gratuity - owed),
    perMonth:
      beforeCap >= cap && eligible ? 0 : (yearDays * dailyPay * share) / 12,
  };
};
