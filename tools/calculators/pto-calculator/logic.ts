import { addMonths, type DayNumber } from "@/lib/dates";

/** How often leave is added, usually with each payslip. */
export const PAY_PERIODS = [
  { value: "week", label: "Every week", perYear: 52 },
  { value: "two-weeks", label: "Every two weeks", perYear: 26 },
  { value: "half-month", label: "Twice a month", perYear: 24 },
  { value: "month", label: "Every month", perYear: 12 },
] as const;

export type PayPeriod = (typeof PAY_PERIODS)[number]["value"];

/** Most steps worked through, about ten years of weeks. */
export const MAX_STEPS = 530;

/** Finds the hours earned in one pay period from the days given for a year. */
export const earnedPerPeriod = (
  daysPerYear: number,
  hoursPerDay: number,
  period: PayPeriod,
): number =>
  (daysPerYear * hoursPerDay) /
  (PAY_PERIODS.find(({ value }) => value === period)?.perYear ?? 12);

/** Finds the hours earned when leave grows with the hours worked, such as 1 hour for every 30. */
export const earnedByHours = (worked: number, forEvery: number): number =>
  worked / forEvery;

/** Splits hours earned into the part that still fits under the limit and the part that is lost. */
export const keepUnder = (
  earned: number,
  start: number,
  cap = Infinity,
): { earned: number; lost: number } => {
  // A balance that starts above the limit stays; it only stops growing.
  const kept = Math.min(earned, Math.max(0, cap - start));
  return { earned: kept, lost: earned - kept };
};

/** Gives the date of a payday, counted from the first one. */
export const paydayAt = (
  first: DayNumber,
  period: PayPeriod,
  index: number,
): DayNumber => {
  if (period === "week") return first + 7 * index;
  if (period === "two-weeks") return first + 14 * index;
  if (period === "month") return addMonths(first, index);
  // Twice a month: the first date and one 15 days later, both moving by whole months.
  return addMonths(first, Math.floor(index / 2)) + (index % 2) * 15;
};

export type PtoRow = {
  day: DayNumber;
  earned: number;
  /** Hours lost because the balance reached the limit. */
  lost: number;
  balance: number;
};

export type PtoPlan = {
  /** Hours to start with. */
  start: number;
  perPeriod: number;
  period: PayPeriod;
  /** The next day leave is added. */
  first: DayNumber;
  /** The day the balance is wanted for. */
  until: DayNumber;
  /** Most hours that can be held; undefined for no limit. */
  cap?: number;
};

/** Adds up leave payday by payday until a date. */
export const growPto = ({
  start,
  perPeriod,
  period,
  first,
  until,
  cap = Infinity,
}: PtoPlan): PtoRow[] => {
  const rows: PtoRow[] = [];
  let balance = start;
  for (let index = 0; index < MAX_STEPS; index += 1) {
    const day = paydayAt(first, period, index);
    if (day > until) break;
    const { earned, lost } = keepUnder(perPeriod, balance, cap);
    balance += earned;
    rows.push({ day, earned, lost, balance });
  }
  return rows;
};
