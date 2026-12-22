export type DateOrder = "dmy" | "mdy";

const MONTHS: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  sept: 9,
  oct: 10,
  nov: 11,
  dec: 12,
  january: 1,
  february: 2,
  march: 3,
  april: 4,
  june: 6,
  july: 7,
  august: 8,
  september: 9,
  october: 10,
  november: 11,
  december: 12,
};

const TIME = String.raw`(?:[ T,]+(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?\s*([ap]\.?m\.?)?)?`;
const ISO = new RegExp(
  String.raw`^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})${TIME}(?:Z|[+-]\d{2}:?\d{2})?$`,
  "i",
);
const NUMERIC = new RegExp(
  String.raw`^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})${TIME}$`,
  "i",
);
const DAY_NAME = new RegExp(
  String.raw`^(\d{1,2})(?:st|nd|rd|th)?[-/ .]+([a-z]+)\.?,?[-/ .]+(\d{2}|\d{4})${TIME}$`,
  "i",
);
const NAME_DAY = new RegExp(
  String.raw`^([a-z]+)\.?[-/ .]+(\d{1,2})(?:st|nd|rd|th)?,?[-/ .]+(\d{2}|\d{4})${TIME}$`,
  "i",
);
const WEEKDAY =
  /^(?:mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun)[a-z]*\.?,?\s+/i;

/** Pads a number with leading zeros. */
const pad = (value: number, length = 2): string =>
  String(value).padStart(length, "0");

/** Turns a two-digit year into four digits: 00–49 become 2000s, 50–99 become 1900s. */
const fullYear = (year: string): number =>
  year.length === 2
    ? (Number(year) < 50 ? 2000 : 1900) + Number(year)
    : Number(year);

/** Builds the ISO text for a date and optional time, or null when the date doesn't exist. */
const build = (
  year: number,
  month: number,
  day: number,
  time: { h?: string; m?: string; s?: string; ampm?: string },
): string | null => {
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  )
    return null;
  const date = `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
  if (time.h === undefined || time.m === undefined) return date;
  let hours = Number(time.h);
  const minutes = Number(time.m);
  const seconds = time.s === undefined ? undefined : Number(time.s);
  if (time.ampm) {
    if (hours < 1 || hours > 12) return null;
    const pm = /^p/i.test(time.ampm);
    hours = (hours % 12) + (pm ? 12 : 0);
  }
  if (hours > 23 || minutes > 59 || (seconds ?? 0) > 59) return null;
  return `${date} ${pad(hours)}:${pad(minutes)}${seconds === undefined ? "" : `:${pad(seconds)}`}`;
};

/**
 * Reads a date written in any common way, e.g. 31/01/2026, 1-Jan-26, Jan 31, 2026 or 2026-01-31 10:30 PM,
 * and returns it as ISO text (YYYY-MM-DD, with HH:MM[:SS] when there is a time); null when it isn't a date.
 */
export const parseDateLoose = (
  input: string,
  order: DateOrder = "dmy",
): string | null => {
  const text = input.trim().replace(WEEKDAY, "");
  if (!text) return null;
  let match = ISO.exec(text);
  if (match) {
    return build(Number(match[1]), Number(match[2]), Number(match[3]), {
      h: match[4],
      m: match[5],
      s: match[6],
      ampm: match[7],
    });
  }
  match = NUMERIC.exec(text);
  if (match) {
    const [first, second] = [Number(match[1]), Number(match[2])];
    const [day, month] = order === "dmy" ? [first, second] : [second, first];
    return build(fullYear(match[3]), month, day, {
      h: match[4],
      m: match[5],
      s: match[6],
      ampm: match[7],
    });
  }
  match = DAY_NAME.exec(text);
  if (match && MONTHS[match[2].toLowerCase()]) {
    return build(
      fullYear(match[3]),
      MONTHS[match[2].toLowerCase()],
      Number(match[1]),
      {
        h: match[4],
        m: match[5],
        s: match[6],
        ampm: match[7],
      },
    );
  }
  match = NAME_DAY.exec(text);
  if (match && MONTHS[match[1].toLowerCase()]) {
    return build(
      fullYear(match[3]),
      MONTHS[match[1].toLowerCase()],
      Number(match[2]),
      {
        h: match[4],
        m: match[5],
        s: match[6],
        ampm: match[7],
      },
    );
  }
  return null;
};
