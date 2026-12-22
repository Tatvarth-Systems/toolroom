import type { DayNumber } from "@/lib/dates";

import { startOfYear, weekdayOf, yearOf } from "../_kit/calendar";

/** Finds the Monday on or before a day. */
const mondayOf = (day: DayNumber): DayNumber =>
  day - ((weekdayOf(day) + 6) % 7);

/** Finds the Monday that starts ISO week 1 of a year: the week with 4 January in it. */
const firstMonday = (year: number): DayNumber =>
  mondayOf(startOfYear(year) + 3);

/** Finds the ISO 8601 week, whose year can differ from the calendar year around New Year. */
export const isoWeek = (day: DayNumber): { year: number; week: number } => {
  // A week belongs to the year its Thursday is in.
  const year = yearOf(mondayOf(day) + 3);
  return { year, week: (mondayOf(day) - firstMonday(year)) / 7 + 1 };
};

/** Counts the ISO weeks in a year, 52 or 53. */
export const isoWeeksIn = (year: number): number =>
  (firstMonday(year + 1) - firstMonday(year)) / 7;

/** Finds the Monday and Sunday of an ISO week. */
export const isoWeekDates = (
  year: number,
  week: number,
): { from: DayNumber; to: DayNumber } => {
  const from = firstMonday(year) + (week - 1) * 7;
  return { from, to: from + 6 };
};

/** Finds the week as counted in the United States: weeks start on Sunday and week 1 holds 1 January. */
export const usWeek = (day: DayNumber): number => {
  const start = startOfYear(yearOf(day));
  return Math.floor((day - start + weekdayOf(start)) / 7) + 1;
};

/** Writes an ISO week the standard way, e.g. "2026-W53". */
export const isoText = ({ year, week }: { year: number; week: number }) =>
  `${year}-W${String(week).padStart(2, "0")}`;

/** Finds the day of the year, from 1, and how many are left after it. */
export const dayOfYear = (day: DayNumber): { number: number; left: number } => {
  const year = yearOf(day);
  return {
    number: day - startOfYear(year) + 1,
    left: startOfYear(year + 1) - 1 - day,
  };
};
