import { addMonths, parseDay, type DayNumber } from "@/lib/dates";

import { BANK_RATES } from "./bank-rates";

/** Days allowed when nothing was agreed in writing. */
export const DEFAULT_DAYS = 15;
/** The longest credit period the Act allows, whatever the contract says. */
export const MAX_AGREED_DAYS = 45;
/** The Act charges three times the RBI Bank Rate. */
export const RATE_MULTIPLE = 3;
/** Longest delay worked out, in months; stops a mistyped year from freezing the page. */
const MAX_MONTHS = 600;

const RATE_STARTS = BANK_RATES.map((entry) => ({
  day: parseDay(entry.from)!,
  rate: entry.rate,
}));

/** First day the built-in list of Bank Rates covers. */
export const FIRST_RATE_DAY = RATE_STARTS[0].day;

export type MsmeInput = {
  amount: number;
  /** Day the goods or services were accepted. */
  acceptedOn: DayNumber;
  /** Credit days agreed in writing; leave out when there was no written agreement. */
  agreedDays?: number;
  /** Day of payment, or the day to work the interest out to. */
  paidOn: DayNumber;
  /** One Bank Rate for the whole delay; leave out to use RBI's rate as it changed. */
  bankRate?: number;
};

/** One monthly rest: interest for up to a month, then added to what is owed. */
export type InterestPeriod = {
  from: DayNumber;
  /** Last day of the period. */
  to: DayNumber;
  days: number;
  /** Yearly interest rate for the period, after multiplying by three. */
  annualRate: number;
  opening: number;
  interest: number;
  closing: number;
};

export type MsmeResult = {
  /** Last day the buyer could pay without interest. */
  dueDay: DayNumber;
  /** True when a longer agreed period was cut to 45 days. */
  capped: boolean;
  daysLate: number;
  interest: number;
  total: number;
  /** Lowest and highest yearly rate in force on any day of the delay. */
  lowestRate: number;
  highestRate: number;
  periods: readonly InterestPeriod[];
};

/** Returns the RBI Bank Rate in force on a day, or undefined before the list starts. */
export const bankRateOn = (day: DayNumber): number | undefined =>
  RATE_STARTS.findLast((entry) => entry.day <= day)?.rate;

/** Averages the Bank Rate over the days from `from` up to but not including `end`. */
const averageBankRate = (from: DayNumber, end: DayNumber): number => {
  let sum = 0;
  for (let day = from; day < end; day += 1) sum += bankRateOn(day) ?? 0;
  return sum / (end - from);
};

/** Lists every Bank Rate in force on some day from `start` up to but not including `end`. */
const bankRatesBetween = (start: DayNumber, end: DayNumber): number[] => [
  bankRateOn(start) ?? 0,
  ...RATE_STARTS.filter((entry) => entry.day > start && entry.day < end).map(
    (entry) => entry.rate,
  ),
];

/** Finds the last day to pay: 15 days from acceptance, or the agreed days up to 45. */
export const findDueDay = (
  acceptedOn: DayNumber,
  agreedDays?: number,
): DayNumber =>
  acceptedOn +
  (agreedDays === undefined
    ? DEFAULT_DAYS
    : Math.min(agreedDays, MAX_AGREED_DAYS));

/** Says whether the built-in rate list reaches back far enough for this delay. */
export const coveredByRateList = (dueDay: DayNumber): boolean =>
  dueDay + 1 >= FIRST_RATE_DAY;

/**
 * Works out interest under section 16 of the MSMED Act: compound, with monthly rests, at three times
 * the Bank Rate, from the day after the last day to pay. A part month is charged by its days.
 */
export const calculateMsmeInterest = (input: MsmeInput): MsmeResult => {
  const { amount, acceptedOn, agreedDays, paidOn, bankRate } = input;
  const dueDay = findDueDay(acceptedOn, agreedDays);
  const start = dueDay + 1;
  const end = paidOn + 1;
  const periods: InterestPeriod[] = [];
  let balance = amount;

  for (let month = 0; month < MAX_MONTHS; month += 1) {
    const from = addMonths(start, month);
    if (from >= end) break;
    const next = addMonths(start, month + 1);
    const stop = Math.min(next, end);
    const annualRate =
      (bankRate ?? averageBankRate(from, stop)) * RATE_MULTIPLE;
    const interest =
      ((balance * annualRate) / 1200) * ((stop - from) / (next - from));
    periods.push({
      from,
      to: stop - 1,
      days: stop - from,
      annualRate,
      opening: balance,
      interest,
      closing: balance + interest,
    });
    balance += interest;
  }

  const rates =
    bankRate === undefined ? bankRatesBetween(start, end) : [bankRate];

  return {
    dueDay,
    capped: agreedDays !== undefined && agreedDays > MAX_AGREED_DAYS,
    daysLate: Math.max(0, paidOn - dueDay),
    interest: balance - amount,
    total: balance,
    lowestRate: Math.min(...rates) * RATE_MULTIPLE,
    highestRate: Math.max(...rates) * RATE_MULTIPLE,
    periods,
  };
};
