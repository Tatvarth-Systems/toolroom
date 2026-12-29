import { addMonths, type DayNumber } from "@/lib/dates";
import { roundTo } from "@/lib/money";

/** Weeks of paid holiday a year, and the most days that makes. Source: GOV.UK, checked 29 December 2026. */
export const WEEKS = 5.6;
export const MAX_DAYS = 28;
/** Share of hours worked that irregular-hours workers earn as holiday, in percent. */
export const IRREGULAR_SHARE = 12.07;

/** Finds days worked in an average week from a shift pattern, e.g. 4 shifts every 8 days. */
export const shiftsPerWeek = (shifts: number, days: number): number =>
  (shifts / days) * 7;

/** Returns the statutory holiday for a full year, in days or shifts. */
export const fullYear = (daysPerWeek: number): number =>
  roundTo(Math.min(MAX_DAYS, WEEKS * daysPerWeek), 6);

/** Rounds up to a step such as half a day, ignoring dust from binary fractions. */
const roundUp = (value: number, step: number): number =>
  roundTo(Math.ceil(roundTo(value / step, 6)) * step, 6);

export type Employment = {
  /** First day of the leave year. */
  yearStart: DayNumber;
  /** First day in the job, when that is inside the leave year. */
  start?: DayNumber;
  /** Last day in the job, when that is inside the leave year. */
  end?: DayNumber;
};

export type Entitlement = {
  /** Days for a full year. */
  full: number;
  /** Days for the part of the year worked, rounded up as the guidance says. */
  days: number;
  /** The same before rounding. */
  exact: number;
  /** Months begun in the leave year; for someone who starts and stays. */
  months?: number;
  /** Calendar days employed and in the leave year; for someone who leaves. */
  employed?: number;
  yearLength: number;
  yearEnd: DayNumber;
};

/** Counts the months of a job that begin before the leave year ends. */
export const monthsStarted = (start: DayNumber, yearEnd: DayNumber): number => {
  let months = 0;
  while (months < 12 && addMonths(start, months) <= yearEnd) months += 1;
  return months;
};

/**
 * Works out statutory holiday the way GOV.UK's guidance does: by months begun for someone who starts
 * part-way through the year, and by calendar days for someone who leaves.
 */
export const entitlement = (
  daysPerWeek: number,
  { yearStart, start, end }: Employment,
): Entitlement => {
  const full = fullYear(daysPerWeek);
  const nextYear = addMonths(yearStart, 12);
  const yearEnd = nextYear - 1;
  const yearLength = nextYear - yearStart;
  const shared = { full, yearLength, yearEnd };
  if (end !== undefined) {
    const employed = end - (start ?? yearStart) + 1;
    const exact = (full * employed) / yearLength;
    return { ...shared, exact, days: roundUp(exact, 0.1), employed };
  }
  if (start !== undefined) {
    const months = monthsStarted(start, yearEnd);
    const exact = (full * months) / 12;
    return { ...shared, exact, days: roundUp(exact, 0.5), months };
  }
  return { ...shared, exact: full, days: roundUp(full, 0.1) };
};

export type IrregularResult = {
  periods: { worked: number; exact: number; holiday: number }[];
  worked: number;
  holiday: number;
};

/** Works out holiday hours for irregular-hours and part-year workers, rounded to the hour in each pay period. */
export const irregularHoliday = (hours: readonly number[]): IrregularResult => {
  const periods = hours.map((worked) => {
    const exact = (worked * IRREGULAR_SHARE) / 100;
    return { worked, exact, holiday: roundTo(exact, 0) };
  });
  return {
    periods,
    worked: roundTo(periods.reduce((sum, { worked }) => sum + worked, 0)),
    holiday: periods.reduce((sum, { holiday }) => sum + holiday, 0),
  };
};
