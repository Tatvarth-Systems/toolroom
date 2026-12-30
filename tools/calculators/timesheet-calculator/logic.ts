/** Reads a 24-hour "HH:MM" time, as a time field gives it, into minutes after midnight. */
export const parseTime = (text: string): number | undefined => {
  const match = /^([01]\d|2[0-3]):([0-5]\d)/.exec(text);
  return match ? Number(match[1]) * 60 + Number(match[2]) : undefined;
};

export type Shift = {
  /** Minutes after midnight. */
  start: number;
  finish: number;
  /** Unpaid break in minutes. */
  rest: number;
};

/** Finds the minutes worked in a shift; one that finishes before it starts ran past midnight. Below zero when the break is too long. */
export const minutesWorked = ({ start, finish, rest }: Shift): number =>
  (finish < start ? finish + 1440 : finish) - start - rest;

export type Overtime = {
  per: "none" | "day" | "week";
  /** Minutes of ordinary time in the day or week. */
  after: number;
  /** What an overtime hour is paid at, e.g. 1.5. */
  rate: number;
};

/** Adds up shifts and splits them into ordinary and overtime minutes, with pay for an hourly rate. */
export const addUp = (
  worked: readonly number[],
  hourly: number,
  { per, after, rate }: Overtime,
) => {
  const total = worked.reduce((sum, minutes) => sum + minutes, 0);
  const overtime =
    per === "day"
      ? worked.reduce((sum, minutes) => sum + Math.max(0, minutes - after), 0)
      : per === "week"
        ? Math.max(0, total - after)
        : 0;
  const ordinary = total - overtime;
  const ordinaryPay = (ordinary / 60) * hourly;
  const overtimePay = (overtime / 60) * hourly * rate;
  return {
    total,
    ordinary,
    overtime,
    ordinaryPay,
    overtimePay,
    pay: ordinaryPay + overtimePay,
  };
};

/** Writes minutes as hours and minutes, e.g. "8 h 30 min". */
export const hoursText = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [
    ...(hours > 0 || rest === 0 ? [`${hours} h`] : []),
    ...(rest > 0 ? [`${rest} min`] : []),
  ].join(" ");
};
