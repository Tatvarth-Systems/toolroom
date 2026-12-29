import type { DayNumber } from "@/lib/dates";

/** Days allowed in any window. */
export const LIMIT = 90;
/** Length of the window that is counted back from each day, that day included. */
export const WINDOW = 180;

/** One visit; the days of entry and exit both count. */
export type Stay = { from: DayNumber; to: DayNumber };

/** Joins visits that overlap or share a day, so that no day is counted twice. */
export const mergeStays = (stays: readonly Stay[]): Stay[] =>
  stays
    .filter((stay) => stay.to >= stay.from)
    .toSorted((a, b) => a.from - b.from)
    .reduce<Stay[]>((merged, stay) => {
      const last = merged.at(-1);
      if (last && stay.from <= last.to)
        merged[merged.length - 1] = {
          from: last.from,
          to: Math.max(last.to, stay.to),
        };
      else merged.push(stay);
      return merged;
    }, []);

/** Counts the days spent in the 180 days that end on a day. The visits must be merged. */
export const daysUsed = (stays: readonly Stay[], on: DayNumber): number =>
  stays.reduce(
    (sum, stay) =>
      sum +
      Math.max(
        0,
        Math.min(stay.to, on) - Math.max(stay.from, on - WINDOW + 1) + 1,
      ),
    0,
  );

/** Finds the first day in the visits on which more than 90 days had been used. */
export const firstOverstay = (
  stays: readonly Stay[],
): DayNumber | undefined => {
  for (const stay of stays)
    for (let day = stay.from; day <= stay.to; day += 1)
      if (daysUsed(stays, day) > LIMIT) return day;
  return undefined;
};

/**
 * Finds the last day someone who enters on a day may stay, if they don't leave before; undefined when
 * they can't enter at all. Old days drop out of the window along the way, so this can be longer than
 * the days that are left on arrival.
 */
export const latestExit = (
  stays: readonly Stay[],
  entry: DayNumber,
): DayNumber | undefined => {
  const past = mergeStays(stays).flatMap((stay) =>
    stay.from < entry
      ? [{ from: stay.from, to: Math.min(stay.to, entry - 1) }]
      : [],
  );
  let last: DayNumber | undefined;
  // Nobody can stay longer than 90 days in a row, so the search always ends.
  for (let day = entry; day < entry + LIMIT; day += 1) {
    if (daysUsed(past, day) + (day - entry + 1) > LIMIT) break;
    last = day;
  }
  return last;
};

/** Finds the first day from a date on which someone may enter again. */
export const earliestEntry = (
  stays: readonly Stay[],
  from: DayNumber,
): DayNumber => {
  const merged = mergeStays(stays);
  let day = from;
  while (day < from + WINDOW && latestExit(merged, day) === undefined) day += 1;
  return day;
};

export type Plan = {
  /** Days used before the trip, in the 180 days that end on the day of entry. */
  used: number;
  /** Days that are free on the day of entry. */
  left: number;
  latest?: DayNumber;
  /** Longest stay from the day of entry, in days. */
  longest: number;
  /** First day to enter when the chosen one is too early. */
  earliest?: DayNumber;
  /** First day over the limit in the visits that were entered. */
  overstay?: DayNumber;
};

/** Works out what a traveller can still do from the visits so far and the day they want to enter. */
export const planTrip = (stays: readonly Stay[], entry: DayNumber): Plan => {
  const merged = mergeStays(stays);
  const before = merged.flatMap((stay) =>
    stay.from < entry
      ? [{ from: stay.from, to: Math.min(stay.to, entry - 1) }]
      : [],
  );
  const used = daysUsed(before, entry);
  const latest = latestExit(merged, entry);
  return {
    used,
    left: Math.max(0, LIMIT - used),
    latest,
    longest: latest === undefined ? 0 : latest - entry + 1,
    earliest: latest === undefined ? earliestEntry(before, entry) : undefined,
    overstay: firstOverstay(merged),
  };
};
