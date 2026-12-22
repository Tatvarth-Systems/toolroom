import type { DayNumber } from "@/lib/dates";

/** Days from the first day of the last period to the due date, by convention. */
export const TERM_DAYS = 280;

// Offsets follow ACOG Committee Opinion 700: 261 days after a day-5 transfer and 263 after a
// day-3 one. Checked 22 December 2026.
export const METHODS = [
  { value: "period", label: "Last period", date: "First day of last period" },
  { value: "conception", label: "Conception date", date: "Date of conception" },
  { value: "ivf5", label: "IVF, day-5 embryo", date: "Date of transfer" },
  { value: "ivf3", label: "IVF, day-3 embryo", date: "Date of transfer" },
  { value: "scan", label: "Ultrasound scan", date: "Date of the scan" },
  { value: "due", label: "Due date I was given", date: "Due date" },
] as const;

export type Method = (typeof METHODS)[number]["value"];

export type DueInput = {
  method: Method;
  date: DayNumber;
  /** Usual days from one period to the next, for the last-period method. */
  cycle?: number;
  /** Days pregnant on the day of the scan, for the ultrasound method. */
  scanAge?: number;
};

/** Finds the days from the date given to the due date. */
export const daysToDue = ({ method, cycle = 28, scanAge = 0 }: DueInput) =>
  ({
    // A longer cycle usually means later ovulation, so the date moves by the difference from 28.
    period: TERM_DAYS + cycle - 28,
    conception: 266,
    ivf5: 261,
    ivf3: 263,
    scan: TERM_DAYS - scanAge,
    due: 0,
  })[method];

/** Estimates the due date. */
export const dueDate = (input: DueInput): DayNumber =>
  input.date + daysToDue(input);

/** Finds how many days pregnant someone is on a date. */
export const daysPregnant = (due: DayNumber, on: DayNumber): number =>
  on - (due - TERM_DAYS);

/** Writes days pregnant as weeks and days. */
export const weeksText = (days: number): string => {
  const weeks = Math.floor(days / 7);
  const rest = days % 7;
  return [
    ...(weeks > 0 || rest === 0
      ? [`${weeks} ${weeks === 1 ? "week" : "weeks"}`]
      : []),
    ...(rest > 0 ? [`${rest} ${rest === 1 ? "day" : "days"}`] : []),
  ].join(" ");
};

/** Names the trimester for a number of days pregnant. */
export const trimester = (days: number): string =>
  days < 14 * 7 ? "First" : days < 28 * 7 ? "Second" : "Third";

/** Points in a pregnancy worth a date, in completed weeks. */
export const MILESTONES = [
  { week: 0, label: "Pregnancy is counted from" },
  { week: 14, label: "Second trimester begins" },
  { week: 28, label: "Third trimester begins" },
  { week: 37, label: "Early term" },
  { week: 39, label: "Full term" },
  { week: 40, label: "Due date" },
  { week: 42, label: "Post-term from" },
] as const;

/** Lists the milestones with their dates. */
export const milestones = (due: DayNumber) =>
  MILESTONES.map(({ week, label }) => ({
    week,
    label,
    day: due - TERM_DAYS + week * 7,
  }));
