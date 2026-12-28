/** Ways pay is quoted, from the shortest period to the longest. */
export const PERIODS = [
  { value: "hour", label: "Hour" },
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "two-weeks", label: "Two weeks" },
  { value: "half-month", label: "Half month (twice a month)" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
] as const;

export type Period = (typeof PERIODS)[number]["value"];

export type Schedule = {
  hoursPerWeek: number;
  daysPerWeek: number;
  /** Weeks in a year that are paid, 52 when all leave is paid. */
  weeksPerYear: number;
};

/** Counts how many of each period are paid in a year. */
export const periodsPerYear = ({
  hoursPerWeek,
  daysPerWeek,
  weeksPerYear,
}: Schedule): Record<Period, number> => ({
  hour: hoursPerWeek * weeksPerYear,
  day: daysPerWeek * weeksPerYear,
  week: weeksPerYear,
  "two-weeks": weeksPerYear / 2,
  "half-month": 24,
  month: 12,
  year: 1,
});

/** Turns pay for one period into pay for every period, after an optional raise in percent. */
export const convertPay = (
  amount: number,
  period: Period,
  schedule: Schedule,
  raise = 0,
): Record<Period, number> => {
  const counts = periodsPerYear(schedule);
  const year = amount * counts[period] * (1 + raise / 100);
  return Object.fromEntries(
    PERIODS.map(({ value }) => [value, year / counts[value]]),
  ) as Record<Period, number>;
};
