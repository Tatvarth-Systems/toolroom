import type { DayNumber } from "@/lib/dates";

import { zoneOffset } from "../unix-timestamp-converter/logic";

/** Places people look for, by names they use; the time zone database only knows some of these cities. */
export const PLACES = [
  { zone: "Asia/Kolkata", label: "India (IST)" },
  { zone: "America/New_York", label: "New York, Eastern Time (ET)" },
  { zone: "America/Chicago", label: "Chicago, Central Time (CT)" },
  { zone: "America/Denver", label: "Denver, Mountain Time (MT)" },
  { zone: "America/Los_Angeles", label: "Los Angeles, Pacific Time (PT)" },
  { zone: "America/Toronto", label: "Toronto" },
  { zone: "America/Vancouver", label: "Vancouver" },
  { zone: "America/Sao_Paulo", label: "São Paulo" },
  { zone: "Europe/London", label: "London (UK time)" },
  { zone: "Europe/Dublin", label: "Dublin" },
  { zone: "Europe/Lisbon", label: "Lisbon" },
  { zone: "Europe/Berlin", label: "Berlin (CET)" },
  { zone: "Europe/Paris", label: "Paris (CET)" },
  { zone: "Europe/Amsterdam", label: "Amsterdam (CET)" },
  { zone: "Europe/Zurich", label: "Zurich (CET)" },
  { zone: "Europe/Istanbul", label: "Istanbul" },
  { zone: "Europe/Moscow", label: "Moscow" },
  { zone: "Africa/Lagos", label: "Lagos" },
  { zone: "Africa/Nairobi", label: "Nairobi" },
  { zone: "Africa/Johannesburg", label: "Johannesburg" },
  { zone: "Asia/Dubai", label: "Dubai (GST)" },
  { zone: "Asia/Riyadh", label: "Riyadh" },
  { zone: "Asia/Karachi", label: "Karachi" },
  { zone: "Asia/Kathmandu", label: "Kathmandu" },
  { zone: "Asia/Dhaka", label: "Dhaka" },
  { zone: "Asia/Colombo", label: "Colombo" },
  { zone: "Asia/Bangkok", label: "Bangkok" },
  { zone: "Asia/Jakarta", label: "Jakarta" },
  { zone: "Asia/Singapore", label: "Singapore" },
  { zone: "Asia/Hong_Kong", label: "Hong Kong" },
  { zone: "Asia/Shanghai", label: "Beijing and Shanghai" },
  { zone: "Asia/Manila", label: "Manila" },
  { zone: "Asia/Tokyo", label: "Tokyo (JST)" },
  { zone: "Asia/Seoul", label: "Seoul" },
  { zone: "Australia/Perth", label: "Perth" },
  { zone: "Australia/Sydney", label: "Sydney and Melbourne" },
  { zone: "Pacific/Auckland", label: "Auckland" },
  { zone: "UTC", label: "UTC" },
] as const;

/** Old names some browsers still report, with the ones used here. */
const RENAMED: Readonly<Record<string, string>> = {
  "Asia/Calcutta": "Asia/Kolkata",
  "Asia/Katmandu": "Asia/Kathmandu",
  "Asia/Saigon": "Asia/Ho_Chi_Minh",
  "Asia/Rangoon": "Asia/Yangon",
  "Europe/Kiev": "Europe/Kyiv",
  "Etc/UTC": "UTC",
};

/** Swaps an outdated zone name for the current one. */
export const currentName = (zone: string): string => RENAMED[zone] ?? zone;

/** Checks that the browser knows a zone, for names that come from a link. */
export const isZone = (zone: string): boolean => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
};

/** Names a zone for reading: the familiar place, or the city in the zone's own name. */
export const placeName = (zone: string): string =>
  PLACES.find((place) => place.zone === zone)?.label ??
  (zone.split("/").at(-1) ?? zone).replaceAll("_", " ");

/** Names a zone in as few words as possible, for table headings. */
export const shortPlace = (zone: string): string =>
  placeName(zone)
    .replace(/ \(.*$/, "")
    .replace(/,.*$/, "");

/** Writes an offset from UTC, e.g. "UTC+5:30". */
export const offsetText = (minutes: number): string => {
  const total = Math.round(Math.abs(minutes));
  const rest = total % 60;
  return `UTC${minutes < 0 ? "−" : "+"}${Math.floor(total / 60)}${rest ? `:${String(rest).padStart(2, "0")}` : ""}`;
};

export type Wall = {
  day: DayNumber;
  /** Minutes after midnight. */
  minutes: number;
  /** Minutes ahead of UTC. */
  offset: number;
};

/** Reads the date and time a clock in a zone shows at a moment. */
export const wallAt = (ms: number, zone: string): Wall => {
  const offset = zoneOffset(ms, zone);
  const total = Math.floor(ms / 60_000 + offset);
  const day = Math.floor(total / 1440);
  return { day, minutes: total - day * 1440, offset };
};

export type ClockStyle = "12" | "24";

/** Writes a time of day, e.g. "6:30 pm" or "18:30". */
export const clockText = (minutes: number, style: ClockStyle): string => {
  const hours = Math.floor(minutes / 60);
  const rest = String(minutes % 60).padStart(2, "0");
  return style === "24"
    ? `${String(hours).padStart(2, "0")}:${rest}`
    : `${hours % 12 || 12}:${rest} ${hours < 12 ? "am" : "pm"}`;
};

/** Says how a date compares with another, blank when it is the same day. */
export const dayShift = (day: DayNumber, from: DayNumber): string =>
  day === from
    ? ""
    : day === from + 1
      ? "next day"
      : day === from - 1
        ? "previous day"
        : `${Math.abs(day - from)} days ${day > from ? "later" : "earlier"}`;

/** Writes the difference between two offsets, e.g. "10 h 30 min behind". */
export const gapFrom = (offset: number, from: number): string => {
  const gap = Math.round(Math.abs(offset - from));
  if (!gap) return "same time";
  const parts = [
    ...(gap >= 60 ? [`${Math.floor(gap / 60)} h`] : []),
    ...(gap % 60 ? [`${gap % 60} min`] : []),
  ];
  return `${parts.join(" ")} ${offset > from ? "ahead" : "behind"}`;
};
