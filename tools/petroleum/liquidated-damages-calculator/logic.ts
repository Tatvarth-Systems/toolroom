import { roundTo } from "@/lib/money";

/** Usual terms in the Manual for Procurement of Works, 2025: percent a week, and the most in all. */
export const WEEKLY = 0.5;
export const MOST = 5;
/** Weekly rate for repair works up to ₹20 lakh, and the cap for inordinate delay. */
export const WEEKLY_REPAIR = 1;
export const MOST_INORDINATE = 10;

/** How days that don't fill a week count. */
export type PartWeek = "whole" | "day" | "drop";

/** Turns days of delay into the weeks that are charged. */
export const chargedWeeks = (days: number, part: PartWeek): number => {
  if (part === "whole") return Math.ceil(days / 7);
  return part === "drop" ? Math.floor(days / 7) : days / 7;
};

/** Finds the damages for a delay, with the point at which the cap is reached. */
export const damagesFor = ({
  value,
  days,
  weekly,
  most,
  part,
}: {
  value: number;
  days: number;
  weekly: number;
  most: number;
  part: PartWeek;
}) => {
  const weeks = chargedWeeks(days, part);
  const percent = weeks * weekly;
  const full = most / weekly;
  return {
    weeks,
    percent: Math.min(percent, most),
    uncapped: roundTo((value * percent) / 100),
    amount: roundTo((value * Math.min(percent, most)) / 100),
    isCapped: percent > most,
    /** First day of delay on which the cap is reached. */
    capDay:
      part === "whole"
        ? (Math.ceil(full - 1e-9) - 1) * 7 + 1
        : part === "drop"
          ? Math.ceil(full - 1e-9) * 7
          : Math.ceil(full * 7 - 1e-9),
  };
};
