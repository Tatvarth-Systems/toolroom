import { addMonths, type DayNumber } from "@/lib/dates";

import { weekdayOf } from "../_kit/calendar";

export const STEPS = [
  { value: "days", label: "Days", one: "day" },
  { value: "weeks", label: "Weeks", one: "week" },
  { value: "months", label: "Months", one: "month" },
  { value: "years", label: "Years", one: "year" },
  { value: "weekdays", label: "Weekdays (Mon to Fri)", one: "weekday" },
] as const;

export type Step = (typeof STEPS)[number]["value"];

/** Moves a date by a number of Mondays to Fridays, never stopping on a weekend unless it doesn't move. */
const moveWeekdays = (day: DayNumber, count: number): DayNumber => {
  const way = Math.sign(count);
  let left = Math.abs(count);
  let at = day;
  while (left > 0) {
    at += way;
    if (weekdayOf(at) % 6 !== 0) left -= 1;
  }
  return at;
};

/** Moves a date forward, or back when the amount is negative. */
export const moveDate = (
  day: DayNumber,
  amount: number,
  step: Step,
): DayNumber => {
  switch (step) {
    case "days":
      return day + amount;
    case "weeks":
      return day + amount * 7;
    case "months":
      return addMonths(day, amount);
    case "years":
      return addMonths(day, amount * 12);
    case "weekdays":
      return moveWeekdays(day, amount);
  }
};
