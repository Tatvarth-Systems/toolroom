import { addMonths, type DayNumber } from "@/lib/dates";
import { calendarGap, type CalendarGap } from "@/tools/time/_kit/calendar";

export type Age = {
  gap: CalendarGap;
  days: number;
  weeks: number;
  months: number;
  /** The next birthday after the date asked about. */
  nextBirthday: DayNumber;
  turning: number;
};

/** Works out an age on a given date, with the next birthday. Someone born on 29 February has it on 28 February in other years. */
export const ageOn = (born: DayNumber, on: DayNumber): Age => {
  const gap = calendarGap(born, on);
  const turning = gap.years + 1;
  return {
    gap,
    days: on - born,
    weeks: Math.floor((on - born) / 7),
    months: gap.years * 12 + gap.months,
    nextBirthday: addMonths(born, turning * 12),
    turning,
  };
};
