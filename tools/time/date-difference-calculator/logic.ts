import type { DayNumber } from "@/lib/dates";

import { calendarGap, countWeekdays, type CalendarGap } from "../_kit/calendar";

export type DateDifference = {
  from: DayNumber;
  to: DayNumber;
  /** Whether the dates were given latest first. */
  swapped: boolean;
  days: number;
  weeks: number;
  extraDays: number;
  weekdays: number;
  gap: CalendarGap;
};

/** Measures the time between two dates, in either order, with or without counting the last day itself. */
export const dateDifference = (
  first: DayNumber,
  second: DayNumber,
  countLast: boolean,
): DateDifference => {
  const from = Math.min(first, second);
  const to = Math.max(first, second);
  const end = countLast ? to + 1 : to;
  const days = end - from;
  return {
    from,
    to,
    swapped: first > second,
    days,
    weeks: Math.floor(days / 7),
    extraDays: days % 7,
    weekdays: countWeekdays(from, days),
    gap: calendarGap(from, end),
  };
};
