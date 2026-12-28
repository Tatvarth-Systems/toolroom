/**
 * Rules checked on 28 December 2026:
 * - US federal: dol.gov, Fact Sheets #23 (over 40 hours in a workweek, one and a half times the
 *   regular rate) and #56C (bonuses count towards the regular rate).
 * - California: dir.ca.gov/dlse/faq_overtime.htm (over 8 hours a day or 40 a week, double time over
 *   12 hours a day, and the seventh day in a row).
 */
export const RULES = [
  { value: "federal", label: "US federal (weekly)" },
  { value: "california", label: "California (daily too)" },
  { value: "own", label: "My own rule" },
] as const;

export type Rule = (typeof RULES)[number]["value"];

/** Hours split by what they are paid at. */
export type SplitHours = { regular: number; overtime: number; double: number };

/** Adds up a list of numbers. */
const sum = (values: readonly number[]): number =>
  values.reduce((total, value) => total + value, 0);

/** Splits a week after a weekly limit. */
export const splitWeekly = (
  days: readonly number[],
  limit: number,
): SplitHours => {
  const total = sum(days);
  const overtime = Math.max(0, total - limit);
  return { regular: total - overtime, overtime, double: 0 };
};

/**
 * Splits a Californian workweek. Hours already paid as daily overtime don't count again towards the
 * 40 hours of the week. The seventh day follows its own rule when all seven days were worked.
 */
export const splitCalifornia = (days: readonly number[]): SplitHours => {
  const sevenInRow = days.length === 7 && days.every((hours) => hours > 0);
  const split = days.map((hours, index) => {
    if (sevenInRow && index === 6)
      return {
        regular: 0,
        overtime: Math.min(hours, 8),
        double: Math.max(0, hours - 8),
      };
    return {
      regular: Math.min(hours, 8),
      overtime: Math.max(0, Math.min(hours, 12) - 8),
      double: Math.max(0, hours - 12),
    };
  });
  const straight = sum(split.map(({ regular }) => regular));
  const beyondWeek = Math.max(0, straight - 40);
  return {
    regular: straight - beyondWeek,
    overtime: sum(split.map(({ overtime }) => overtime)) + beyondWeek,
    double: sum(split.map(({ double }) => double)),
  };
};

export type OvertimePay = {
  /** Pay for an ordinary hour, with the bonus spread over the week when there is one. */
  regularRate: number;
  regularPay: number;
  overtimePay: number;
  doublePay: number;
  bonus: number;
  /** What the bonus adds to overtime pay. */
  bonusOvertime: number;
  /** The part of the pay above the regular rate, the "half" in time and a half. */
  premium: number;
  total: number;
};

/**
 * Works out the week's pay. A promised bonus raises the regular rate, so each overtime hour earns
 * the extra share of the bonus per hour as well, as in Fact Sheet #56C.
 */
export const overtimePay = (
  hours: SplitHours,
  hourly: number,
  multiplier: number,
  bonus = 0,
): OvertimePay => {
  const worked = hours.regular + hours.overtime + hours.double;
  const bonusPerHour = worked > 0 ? bonus / worked : 0;
  const bonusOvertime = bonusPerHour * (multiplier - 1) * hours.overtime;
  const regularPay = hours.regular * hourly;
  const overtime = hours.overtime * hourly * multiplier;
  const doublePay = hours.double * hourly * 2;
  return {
    regularRate: hourly + bonusPerHour,
    regularPay,
    overtimePay: overtime,
    doublePay,
    bonus,
    bonusOvertime,
    premium:
      hours.overtime * hourly * (multiplier - 1) +
      hours.double * hourly +
      bonusOvertime,
    total: regularPay + overtime + doublePay + bonus + bonusOvertime,
  };
};
