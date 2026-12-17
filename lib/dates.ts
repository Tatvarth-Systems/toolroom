const DAY_MS = 86_400_000;

/**
 * Calendar days as whole numbers counted from 1 January 1970. Plain integers keep date sums
 * free of time zones and daylight saving: the gap between two dates is one subtraction.
 */
export type DayNumber = number;

/** Reads a YYYY-MM-DD date, as a date field gives it; undefined when blank or not a real date. */
export const parseDay = (text: string): DayNumber | undefined => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return undefined;
  const ms = Date.UTC(+match[1], +match[2] - 1, +match[3]);
  return new Date(ms).toISOString().slice(0, 10) === text
    ? ms / DAY_MS
    : undefined;
};

/** Writes a day as YYYY-MM-DD. */
export const toIsoDate = (day: DayNumber): string =>
  new Date(day * DAY_MS).toISOString().slice(0, 10);

/** Moves a day by whole months, using the last day of the month when the date doesn't exist (31 Jan + 1 = 28 Feb). */
export const addMonths = (day: DayNumber, months: number): DayNumber => {
  const date = new Date(day * DAY_MS);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + months;
  const lastDate = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return Date.UTC(year, month, Math.min(date.getUTCDate(), lastDate)) / DAY_MS;
};

// Written out because browsers disagree on short names ("Sep" or "Sept"), and a page built on the
// server must match what the browser draws.
export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** Formats a day for reading, e.g. "17 Dec 2026". */
export const formatDay = (day: DayNumber): string => {
  const date = new Date(day * DAY_MS);
  return `${date.getUTCDate()} ${MONTH_NAMES[date.getUTCMonth()].slice(0, 3)} ${date.getUTCFullYear()}`;
};

/** Returns today's date on the visitor's own calendar as YYYY-MM-DD. */
export const todayIso = (): string => {
  const now = new Date();
  return toIsoDate(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY_MS,
  );
};

/** Returns how many days a month has; 30 when the month can't be read. */
export const daysInMonth = (month: string): number => {
  const [year, index] = month.split("-").map(Number);
  return (index && new Date(Date.UTC(year, index, 0)).getUTCDate()) || 30;
};

/** Moves a YYYY-MM month by some months. */
export const shiftMonth = (month: string, by: number): string => {
  const [year, index] = month.split("-").map(Number);
  return new Date(Date.UTC(year, index - 1 + by, 1)).toISOString().slice(0, 7);
};

/** Writes a YYYY-MM month for reading, e.g. "November 2026"; blank when it isn't one. */
export const monthText = (month: string): string => {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(month);
  return match ? `${MONTH_NAMES[Number(match[2]) - 1]} ${match[1]}` : "";
};
