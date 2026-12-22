import { currentName, isZone } from "../_kit/zones";

export const PREFIX = "places=";
export const MOST_PLACES = 12;
export const FIRST_PLACES = [
  "Europe/London",
  "America/New_York",
  "America/Los_Angeles",
  "Asia/Dubai",
  "Asia/Singapore",
  "Australia/Sydney",
];

/** Writes a list of zones for the end of a link. */
export const writePlaces = (zones: readonly string[]): string =>
  // A plus sign, as in "Etc/GMT+5", would be read back as a space.
  PREFIX + zones.join(",").replaceAll("+", "%2B");

/** Reads the zones from a link, dropping any the browser doesn't know; undefined when none are left. */
export const readPlaces = (hash: string): string[] | undefined => {
  if (!hash.startsWith(PREFIX)) return undefined;
  // URLSearchParams copes with links that were cut short or damaged.
  const zones = (new URLSearchParams(hash).get("places") ?? "")
    .split(",")
    .map(currentName)
    .filter(isZone);
  return zones.length ? [...new Set(zones)].slice(0, MOST_PLACES) : undefined;
};

/** Tells whether it is roughly daytime, from 6 in the morning to 6 in the evening. */
export const isDaytime = (minutes: number): boolean =>
  minutes >= 360 && minutes < 1080;
