import { parseDay } from "@/lib/dates";

import { currentName, isZone } from "../_kit/zones";

export const PREFIX = "event=";
export const LONGEST_NAME = 60;

export type EventPlan = {
  name: string;
  /** YYYY-MM-DD and HH:MM on a clock in the zone. */
  date: string;
  time: string;
  zone: string;
};

/** Writes an event for the end of a link. */
export const writeEvent = ({ name, date, time, zone }: EventPlan): string =>
  `${PREFIX}${new URLSearchParams({ name, date, time, zone }).toString()}`;

/** Reads an event from a link; undefined unless every part makes sense. */
export const readEvent = (hash: string): EventPlan | undefined => {
  if (!hash.startsWith(PREFIX)) return undefined;
  const parts = new URLSearchParams(hash.slice(PREFIX.length));
  const date = parts.get("date") ?? "";
  const time = parts.get("time") ?? "";
  const zone = currentName(parts.get("zone") ?? "");
  if (
    parseDay(date) === undefined ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
    !isZone(zone)
  )
    return undefined;
  return {
    name: (parts.get("name") ?? "").slice(0, LONGEST_NAME),
    date,
    time,
    zone,
  };
};

export type Parts = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

/** Splits seconds into days, hours, minutes and seconds. */
export const splitSeconds = (total: number): Parts => ({
  days: Math.floor(total / 86_400),
  hours: Math.floor((total % 86_400) / 3600),
  minutes: Math.floor((total % 3600) / 60),
  seconds: total % 60,
});
