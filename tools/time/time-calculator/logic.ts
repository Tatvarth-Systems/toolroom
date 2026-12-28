/** What a time with one colon means: 1:30 is an hour and a half on a timesheet, but 90 seconds on a video. */
export type Colon = "hours" | "minutes";

const DAY = 86_400;
/** Longest time read, about a thousand years, so that sums stay exact. */
const MAX_SECONDS = 1e12;

const UNITS: readonly (readonly [RegExp, number])[] = [
  [/^d(?:ays?)?$/, DAY],
  [/^h(?:(?:ou)?rs?)?$/, 3600],
  [/^m(?:in(?:ute)?s?)?$/, 60],
  [/^s(?:ec(?:ond)?s?)?$/, 1],
];

/** Reads "1:30" or "1:30:15"; parts after the first must stay below 60. */
const readColons = (text: string, colon: Colon): number | undefined => {
  const match = /^(\d+):(\d{1,2})(?::(\d{1,2}))?$/.exec(text);
  if (!match) return undefined;
  const parts = match.slice(1).filter(Boolean).map(Number);
  if (parts.slice(1).some((part) => part > 59)) return undefined;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return colon === "hours"
    ? parts[0] * 3600 + parts[1] * 60
    : parts[0] * 60 + parts[1];
};

/** Reads "1h 30m", "45 min" or "1.5 hours". */
const readUnits = (text: string): number | undefined => {
  if (!/^(?:\d*[.,]?\d+\s*[a-z]+[\s,]*(?:and\s+)?)+$/.test(text))
    return undefined;
  let total = 0;
  for (const [, number, word] of text.matchAll(/(\d*[.,]?\d+)\s*([a-z]+)/g)) {
    const unit = UNITS.find(([pattern]) => pattern.test(word));
    if (!unit) return undefined;
    total += Number(number.replace(",", ".")) * unit[1];
  }
  return total;
};

/** Reads a length of time into seconds; a bare number counts as hours or minutes, like the first part of a colon time. */
export const readDuration = (
  text: string,
  colon: Colon = "hours",
): number | undefined => {
  const clean = text.trim().toLowerCase();
  const plain = /^\d*[.,]?\d+$/.test(clean)
    ? Number(clean.replace(",", ".")) * (colon === "hours" ? 3600 : 60)
    : undefined;
  const seconds = plain ?? readColons(clean, colon) ?? readUnits(clean);
  return seconds !== undefined && seconds <= MAX_SECONDS
    ? Math.round(seconds)
    : undefined;
};

export type TimeLine = {
  /** Line number, from 1. */
  line: number;
  text: string;
  /** Seconds, below zero when the line starts with a minus; undefined when it can't be read. */
  seconds?: number;
};

/** Reads a list with one time on each line; a leading minus takes that time away. Blank lines are skipped. */
export const readTimes = (text: string, colon: Colon): TimeLine[] =>
  text.split(/\r\n?|\n/).flatMap((raw, index) => {
    const line = raw.trim();
    if (!line) return [];
    const [, sign, rest] = /^([+\-−–]?)\s*(.*)$/.exec(line)!;
    const read = readDuration(rest, colon);
    return [
      {
        line: index + 1,
        text: line,
        seconds: read === undefined || !sign || sign === "+" ? read : 0 - read,
      },
    ];
  });

/** Writes seconds as "26 h 5 min 30 s", leaving out parts that are zero. */
export const wordsOf = (seconds: number): string => {
  const size = Math.abs(seconds);
  const parts = [
    [Math.floor(size / 3600), "h"],
    [Math.floor((size % 3600) / 60), "min"],
    [size % 60, "s"],
  ] as const;
  const text = parts
    .filter(([count]) => count)
    .map(([count, unit]) => `${count} ${unit}`)
    .join(" ");
  return `${seconds < 0 ? "−" : ""}${text || "0 min"}`;
};

/** Writes seconds as "26:05:30". */
export const clockOf = (seconds: number): string => {
  const size = Math.abs(seconds);
  return `${seconds < 0 ? "−" : ""}${[
    Math.floor(size / 3600),
    Math.floor((size % 3600) / 60),
    size % 60,
  ]
    .map((part) => String(part).padStart(2, "0"))
    .join(":")}`;
};

/** Moves a time of day, in seconds after midnight, and says how many days away it lands. */
export const moveClock = (
  start: number,
  change: number,
): { time: number; days: number } => {
  const moved = start + change;
  const days = Math.floor(moved / DAY);
  return { time: moved - days * DAY, days };
};

/** Finds the time from one time of day to another; an earlier end is on the next day. */
export const timeBetween = (from: number, to: number): number =>
  to < from ? to + DAY - from : to - from;

/** Writes a time of day both ways, e.g. "5:40 PM (17:40)". */
export const timeOfDay = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const rest = seconds % 60;
  const tail = `${minutes}${rest ? `:${String(rest).padStart(2, "0")}` : ""}`;
  return `${hours % 12 || 12}:${tail} ${hours < 12 ? "AM" : "PM"} (${String(hours).padStart(2, "0")}:${tail})`;
};
