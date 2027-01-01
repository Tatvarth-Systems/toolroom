import {
  fromWallTime,
  zoneOffset,
} from "@/tools/time/unix-timestamp-converter/logic";

import type { Cron, SpecialDay } from "./parse";

export type Run = {
  ms: number;
  /** The clock is put forward over this time, so schedulers differ on what happens. */
  skipped?: boolean;
};

const DAY = 86_400_000;
/** Far enough to reach 29 February on one given weekday. */
const MAX_DAYS = 366 * 30;

/** Returns whether a special rule matches a date, given as midnight UTC. */
const matchesSpecial = (rule: SpecialDay, date: Date): boolean => {
  const day = date.getUTCDate();
  const weekday = date.getUTCDay();
  const last = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0),
  ).getUTCDate();
  if (rule.type === "last") return day === last;
  if (rule.type === "last-weekday")
    return weekday === rule.weekday && day > last - 7;
  if (rule.type === "nth-weekday")
    return weekday === rule.weekday && Math.ceil(day / 7) === rule.nth;
  if (rule.day > last) return false;
  const target = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), rule.day),
  ).getUTCDay();
  let nearest = rule.day;
  // The nearest weekday never leaves the month.
  if (target === 6) nearest += rule.day === 1 ? 2 : -1;
  if (target === 0) nearest += rule.day === last ? -2 : 1;
  return day === nearest;
};

/** Returns whether cron runs on a date, following the rules of standard cron for its two day fields. */
export const matchesDate = (cron: Cron, date: Date): boolean => {
  const { day, weekday, month } = cron;
  if (!month.values.includes(date.getUTCMonth() + 1)) return false;
  const dayFits =
    day.values.includes(date.getUTCDate()) ||
    day.special.some((rule) => matchesSpecial(rule, date));
  const weekdayFits =
    weekday.values.includes(date.getUTCDay()) ||
    weekday.special.some((rule) => matchesSpecial(rule, date));
  return day.star || weekday.star
    ? dayFits && weekdayFits
    : dayFits || weekdayFits;
};

/** Lists the next runs after a moment in a time zone; fewer or none when the dates don't exist. */
export const nextRuns = (
  cron: Cron,
  afterMs: number,
  zone: string,
  count: number,
): Run[] => {
  const runs: Run[] = [];
  const seen = new Set<number>();
  const wallNow = afterMs + zoneOffset(afterMs, zone) * 60_000;
  const today = Math.floor(wallNow / DAY) * DAY;
  /** Standard cron lets such jobs follow the clock when it changes, and runs others once. */
  const follows = cron.hour.star || cron.minute.star;

  for (let offset = 0; offset < MAX_DAYS && runs.length < count; offset++) {
    const midnight = today + offset * DAY;
    const date = new Date(midnight);
    if (!matchesDate(cron, date)) continue;
    const dateText = date.toISOString().slice(0, 10);
    /** How far clocks move around this day, in minutes. */
    const change =
      zoneOffset(midnight + 2 * DAY, zone) - zoneOffset(midnight - DAY, zone);
    // A repeated hour can put runs out of order, so a day is sorted before it is cut.
    const found: Run[] = [];
    const wanted = count - runs.length + (change ? 200 : 0);
    day: for (const hour of cron.hour.values)
      for (const minute of cron.minute.values)
        for (const second of cron.second.values) {
          const wall = midnight + ((hour * 60 + minute) * 60 + second) * 1000;
          if (wall <= wallNow - Math.abs(change) * 60_000) continue;
          const time = fromWallTime(
            dateText,
            new Date(wall).toISOString().slice(11, 19),
            zone,
          );
          if (!time) continue;
          const skipped = time.note === "skipped";
          // Jobs with a star in the hour or minute simply have no run in a missing hour.
          if (skipped && follows) continue;
          const moments = [time.ms];
          // They do run again in a repeated hour.
          if (time.note === "twice" && follows)
            moments.push(time.ms + Math.abs(change) * 60_000);
          for (const ms of moments)
            if (ms > afterMs && !seen.has(ms)) {
              seen.add(ms);
              found.push(skipped ? { ms, skipped } : { ms });
            }
          if (found.length >= wanted) break day;
        }
    found.sort((a, b) => a.ms - b.ms);
    runs.push(...found.slice(0, count - runs.length));
  }
  return runs;
};
