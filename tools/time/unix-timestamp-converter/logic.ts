import { failure, success, type Result } from "@/tools/developer/_kit/result";

export type Unit = "s" | "ms" | "us" | "ns";

/** A moment kept in whole nanoseconds, so no unit loses digits. */
export type Moment = { nanoseconds: bigint; unit?: Unit };

export const UNITS: Record<Unit, { name: string; size: bigint }> = {
  s: { name: "seconds", size: BigInt(1_000_000_000) },
  ms: { name: "milliseconds", size: BigInt(1_000_000) },
  us: { name: "microseconds", size: BigInt(1000) },
  ns: { name: "nanoseconds", size: BigInt(1) },
};

const ZERO = BigInt(0);
/** The furthest moment JavaScript dates can show, in milliseconds. */
const MAX_MS = 8.64e15;

/** Divides rounding down, also for negative numbers, so moments before 1970 stay correct. */
const floorDivide = (value: bigint, by: bigint): bigint => {
  const quotient = value / by;
  return value % by < ZERO ? quotient - BigInt(1) : quotient;
};

/** Guesses a timestamp's unit from its number of digits: 10 for seconds today, 13 for milliseconds. */
export const guessUnit = (digits: number): Unit => {
  if (digits <= 11) return "s";
  if (digits <= 14) return "ms";
  return digits <= 17 ? "us" : "ns";
};

/** Returns a moment as Unix milliseconds. */
export const toMilliseconds = (moment: Moment): number =>
  Number(floorDivide(moment.nanoseconds, UNITS.ms.size));

/** Writes a moment as a timestamp in one unit, dropping anything smaller. */
export const toTimestamp = (moment: Moment, unit: Unit): string =>
  floorDivide(moment.nanoseconds, UNITS[unit].size).toString();

/** Returns whether a YYYY-MM-DD date is in the calendar; browsers quietly turn 30 February into 2 March. */
const isRealDate = (date: string): boolean => {
  const ms = Date.parse(`${date}T00:00:00Z`);
  return !Number.isNaN(ms) && new Date(ms).toISOString().startsWith(date);
};

/** Reads a timestamp in any unit, or a date with a time zone such as ISO 8601. */
export const readMoment = (
  input: string,
  unit: Unit | "auto",
): Result<Moment> => {
  const text = input.trim().replace(/^["']|["',]+$/g, "");
  const number = /^([+-]?)(\d[\d,_ ]*)(?:\.(\d+))?$/.exec(text);
  let moment: Moment;
  if (number) {
    const digits = number[2].replace(/[,_ ]/g, "");
    if (digits.length > 30) return failure("This number is too long.");
    const used =
      unit === "auto" ? guessUnit(digits.replace(/^0+/, "").length) : unit;
    const { size } = UNITS[used];
    const fraction = BigInt((number[3] ?? "").slice(0, 9).padEnd(9, "0"));
    const value = BigInt(digits) * size + (fraction * size) / UNITS.s.size;
    moment = { nanoseconds: number[1] === "-" ? -value : value, unit: used };
  } else {
    if (!/^\d{4}-\d{2}-\d{2}|[a-z]{3}/i.test(text))
      return failure(
        "Enter a timestamp such as 1700000000, or a date such as 2026-01-31T10:30:00Z.",
      );
    const ms = Date.parse(text);
    const day = /^\d{4}-\d{2}-\d{2}/.exec(text)?.[0];
    if (Number.isNaN(ms) || (day && !isRealDate(day)))
      return failure(
        "This date can't be read. Try the form 2026-01-31T10:30:00Z.",
      );
    moment = { nanoseconds: BigInt(ms) * UNITS.ms.size };
  }
  return Math.abs(toMilliseconds(moment)) > MAX_MS
    ? failure(
        "This is further away than dates can go. Check that the unit is right.",
      )
    : success(moment);
};

/** Formatters by time zone, because making one takes far longer than using it. */
const zoneFormats = new Map<string, Intl.DateTimeFormat>();

/** Returns the formatter for a time zone, made on first use. */
const zoneFormat = (zone: string): Intl.DateTimeFormat => {
  const known = zoneFormats.get(zone);
  if (known) return known;
  const format = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    calendar: "gregory",
    hourCycle: "h23",
    era: "short",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  });
  zoneFormats.set(zone, format);
  return format;
};

/**
 * Places that gave up changing their clocks in 2026, or put it off, with a zone that has the new time.
 * Browsers with older time zone data don't know it. From the news of tzdb 2026b to 2026f, read on 30
 * December 2026. Remove an entry if the place changes its clocks again.
 */
const NEW_TIMES: readonly {
  zones: readonly string[];
  from: number;
  until?: number;
  same: string;
}[] = [
  {
    zones: ["America/Vancouver"],
    from: Date.UTC(2026, 10, 1),
    same: "Etc/GMT+7",
  },
  {
    zones: ["America/Edmonton", "America/Yellowknife", "America/Inuvik"],
    from: Date.UTC(2026, 10, 1),
    same: "Etc/GMT+6",
  },
  {
    zones: ["America/Winnipeg"],
    from: Date.UTC(2026, 10, 1),
    same: "Etc/GMT+5",
  },
  {
    zones: ["Africa/Casablanca", "Africa/El_Aaiun"],
    from: Date.UTC(2026, 8, 20, 1),
    same: "UTC",
  },
  {
    zones: ["America/Havana"],
    from: Date.UTC(2026, 10, 1),
    until: Date.UTC(2027, 10, 7, 5),
    same: "Etc/GMT+4",
  },
];

/** Swaps a zone for one with the right time, where a browser's own data may be too old to know it. */
export const upToDateZone = (ms: number, zone: string): string =>
  NEW_TIMES.find(
    ({ zones, from, until = Infinity }) =>
      zones.includes(zone) && ms >= from && ms < until,
  )?.same ?? zone;

/** Splits a moment into its calendar parts in a time zone. */
const zoneParts = (ms: number, zone: string): Record<string, number> =>
  Object.fromEntries(
    zoneFormat(upToDateZone(ms, zone))
      .formatToParts(ms)
      .map(({ type, value }) => [
        type,
        type === "era" ? Number(value.startsWith("B")) : Number(value),
      ]),
  );

/** Returns how many minutes a zone is ahead of UTC at a moment. */
export const zoneOffset = (ms: number, zone: string): number => {
  const { era, year, month, day, hour, minute, second } = zoneParts(ms, zone);
  const wall = new Date(0);
  // setUTCFullYear, because Date.UTC reads years 0 to 99 as 1900 to 1999.
  wall.setUTCFullYear(era ? 1 - year : year, month - 1, day);
  wall.setUTCHours(hour, minute, second);
  return (wall.getTime() - Math.floor(ms / 1000) * 1000) / 60_000;
};

/** Writes an offset as +05:30, or Z for UTC. */
const formatOffset = (minutes: number): string => {
  if (!minutes) return "Z";
  const total = Math.round(Math.abs(minutes));
  const hours = String(Math.floor(total / 60)).padStart(2, "0");
  return `${minutes < 0 ? "-" : "+"}${hours}:${String(total % 60).padStart(2, "0")}`;
};

/** Writes a moment as ISO 8601 in a time zone, e.g. 2026-01-31T16:00:00+05:30. */
export const toIsoInZone = (ms: number, zone: string): string => {
  const offset = zoneOffset(ms, zone);
  const wall = new Date(ms + offset * 60_000).toISOString();
  return wall.replace(ms % 1000 ? /Z$/ : /\.000Z$/, "") + formatOffset(offset);
};

export type WallTime = {
  ms: number;
  /** "skipped" when clocks jumped over this time, "twice" when it happened two times. */
  note?: "skipped" | "twice";
};

/** Finds the moment a clock in a time zone showed a date and time (YYYY-MM-DD and HH:MM or HH:MM:SS). */
export const fromWallTime = (
  date: string,
  time: string,
  zone: string,
): WallTime | undefined => {
  const wall = Date.parse(`${date}T${time}Z`);
  if (Number.isNaN(wall) || !isRealDate(date)) return undefined;
  // The offset a day either side covers any clock change near this time.
  const offsets = [
    zoneOffset(wall - 86_400_000, zone),
    zoneOffset(wall + 86_400_000, zone),
  ];
  const fits = [...new Set(offsets)]
    .map((offset) => ({ offset, ms: wall - offset * 60_000 }))
    .filter(({ offset, ms }) => zoneOffset(ms, zone) === offset)
    .map(({ ms }) => ms)
    .sort((a, b) => a - b);
  if (!fits.length) return { ms: wall - offsets[0] * 60_000, note: "skipped" };
  return { ms: fits[0], note: fits.length > 1 ? "twice" : undefined };
};

const RELATIVE = [
  ["year", 31_556_952],
  ["month", 2_629_746],
  ["day", 86_400],
  ["hour", 3600],
  ["minute", 60],
  ["second", 1],
] as const;

/** Says how far a moment is from now, e.g. "3 days ago" or "in 2 hours". */
export const describeDistance = (ms: number, nowMs: number): string => {
  const seconds = Math.round((ms - nowMs) / 1000);
  const [unit, size] =
    RELATIVE.find(([, length]) => Math.abs(seconds) >= length) ?? RELATIVE[5];
  return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(
    Math.trunc(seconds / size),
    unit,
  );
};
