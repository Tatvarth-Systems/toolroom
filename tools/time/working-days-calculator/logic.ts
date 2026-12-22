import type { DayNumber } from "@/lib/dates";

import { weekdayOf } from "../_kit/calendar";

/** Weekly days off. `saturdays` lists which Saturdays of the month are off when not all are. */
export const WEEKENDS = [
  { value: "sat-sun", label: "Saturday and Sunday", off: [0, 6] },
  { value: "sun", label: "Sunday only", off: [0] },
  {
    value: "sun-2-4",
    label: "Sunday, 2nd and 4th Saturday",
    off: [0],
    saturdays: [2, 4],
  },
  {
    value: "sun-1-3",
    label: "Sunday, 1st and 3rd Saturday",
    off: [0],
    saturdays: [1, 3],
  },
  { value: "fri-sat", label: "Friday and Saturday", off: [5, 6] },
] as const satisfies readonly {
  value: string;
  label: string;
  off: readonly number[];
  saturdays?: readonly number[];
}[];

export type WeekendId = (typeof WEEKENDS)[number]["value"];

/** The longest stretch worked through, about a hundred years. */
export const MAX_DAYS = 36_600;

/** Tells whether a day is a weekly day off. */
export const isWeeklyOff = (day: DayNumber, weekend: WeekendId): boolean => {
  const rule: { off: readonly number[]; saturdays?: readonly number[] } =
    WEEKENDS.find(({ value }) => value === weekend) ?? WEEKENDS[0];
  const weekday = weekdayOf(day);
  if (rule.off.includes(weekday)) return true;
  if (weekday !== 6 || !rule.saturdays) return false;
  const date = new Date(day * 86_400_000).getUTCDate();
  return rule.saturdays.includes(Math.ceil(date / 7));
};

export type WorkingDays = {
  total: number;
  working: number;
  weeklyOff: number;
  /** Holidays that fell on what would have been a working day. */
  holidays: number;
};

/** Counts the working days from one date to another, both included. */
export const countWorkingDays = (
  from: DayNumber,
  to: DayNumber,
  weekend: WeekendId,
  holidays: ReadonlySet<DayNumber>,
): WorkingDays => {
  let weeklyOff = 0;
  let onHoliday = 0;
  for (let day = from; day <= to; day += 1) {
    if (isWeeklyOff(day, weekend)) weeklyOff += 1;
    else if (holidays.has(day)) onHoliday += 1;
  }
  const total = to - from + 1;
  return {
    total,
    working: total - weeklyOff - onHoliday,
    weeklyOff,
    holidays: onHoliday,
  };
};

/** Finds the day on which a number of working days is complete, counting from the start date itself. */
export const finishDate = (
  from: DayNumber,
  count: number,
  weekend: WeekendId,
  holidays: ReadonlySet<DayNumber>,
): DayNumber => {
  let left = count;
  let day = from - 1;
  while (left > 0) {
    day += 1;
    if (!isWeeklyOff(day, weekend) && !holidays.has(day)) left -= 1;
  }
  return day;
};
