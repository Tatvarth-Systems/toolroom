import { addMonths, type DayNumber } from "@/lib/dates";

import { fifteenDays, GRATUITY_CAP } from "../_kit/gratuity";

/** How the job ended, which decides the service needed. */
export type Ending = "leaving" | "fixed-term" | "death" | "disablement";

export type Service = { years: number; months: number; days: number };

/** Counts whole years, months and days worked, the last day included. */
export const serviceBetween = (
  joined: DayNumber,
  lastDay: DayNumber,
): Service => {
  const end = lastDay + 1;
  let total = 0;
  while (addMonths(joined, total + 1) <= end) total += 1;
  return {
    years: Math.floor(total / 12),
    months: total % 12,
    days: end - addMonths(joined, total),
  };
};

/** Says whether part years are paid by the month, as section 53(2) has it for two kinds of ending. */
export const isProRata = (ending: Ending): boolean =>
  ending === "death" || ending === "fixed-term";

/** Turns service into the years that are paid: a part above six months counts as a whole year, unless it is paid pro rata. */
export const paidYears = (
  { years, months, days }: Service,
  ending: Ending,
): number => {
  if (isProRata(ending)) return years + months / 12;
  return years + (months > 6 || (months === 6 && days > 0) ? 1 : 0);
};

/**
 * Finds the wages gratuity is counted on: basic pay and dearness allowance, but at least half of the
 * whole monthly pay, as section 2(88) and the Ministry's examples have it.
 */
export const gratuityWages = (basic: number, wholePay = 0): number =>
  Math.max(basic, wholePay / 2);

export type Gratuity = {
  service: Service;
  years: number;
  wages: number;
  /** Before the cap. */
  full: number;
  amount: number;
  capped: boolean;
  /** Why nothing is due by law, or a case that is argued over. */
  status: "due" | "too-short" | "disputed";
};

/** Works out the gratuity the law asks for. */
export const findGratuity = (
  service: Service,
  ending: Ending,
  wages: number,
): Gratuity => {
  const years = paidYears(service, ending);
  const enough =
    ending === "death" ||
    ending === "disablement" ||
    service.years >= (ending === "leaving" ? 5 : 1);
  const full = fifteenDays(wages) * years;
  return {
    service,
    years,
    wages,
    full,
    amount: Math.min(full, GRATUITY_CAP),
    capped: full > GRATUITY_CAP,
    status: enough
      ? "due"
      : // About 240 days into the fifth year.
        ending === "leaving" && service.years === 4 && service.months >= 8
        ? "disputed"
        : "too-short",
  };
};
