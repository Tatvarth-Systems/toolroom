import { addMonths, formatDay, type DayNumber } from "@/lib/dates";
import { numberLocale } from "@/lib/money";

export const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

/** Finds the day of the week, 0 for Sunday to 6 for Saturday. */
export const weekdayOf = (day: DayNumber): number =>
  // Day 0, 1 January 1970, was a Thursday. The extra 7 keeps earlier days positive.
  (((day + 4) % 7) + 7) % 7;

/** Writes a date with its weekday, e.g. "Friday, 1 Jan 2027". */
export const formatLongDay = (day: DayNumber): string =>
  `${WEEKDAYS[weekdayOf(day)]}, ${formatDay(day)}`;

/** Finds the first day of a year. */
export const startOfYear = (year: number): DayNumber =>
  Date.UTC(year, 0, 1) / 86_400_000;

/** Reads the calendar year a day falls in. */
export const yearOf = (day: DayNumber): number =>
  new Date(day * 86_400_000).getUTCFullYear();

export type CalendarGap = { years: number; months: number; days: number };

/** Measures the gap between two dates in whole years, months and days, the way people state an age. */
export const calendarGap = (from: DayNumber, to: DayNumber): CalendarGap => {
  // Start a little high and step back to the last whole month that fits.
  let months = Math.ceil((to - from) / 28);
  while (addMonths(from, months) > to) months -= 1;
  return {
    years: Math.floor(months / 12),
    months: months % 12,
    days: to - addMonths(from, months),
  };
};

/** Writes a count with its unit, e.g. "1 day" or "12 days". */
export const counted = (count: number, unit: string): string =>
  `${count.toLocaleString(numberLocale())} ${unit}${count === 1 ? "" : "s"}`;

/** Writes a gap in words, leaving out parts that are zero. */
export const gapText = ({ years, months, days }: CalendarGap): string => {
  const parts = [
    ...(years ? [counted(years, "year")] : []),
    ...(months ? [counted(months, "month")] : []),
    ...(days ? [counted(days, "day")] : []),
  ];
  return parts.join(" ") || "0 days";
};

/** Counts Mondays to Fridays in a run of days. */
export const countWeekdays = (from: DayNumber, length: number): number => {
  const rest = length % 7;
  const extra = Array.from({ length: rest }, (_, index) =>
    weekdayOf(from + index),
  ).filter((weekday) => weekday !== 0 && weekday !== 6).length;
  return ((length - rest) / 7) * 5 + extra;
};
