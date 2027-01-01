import { describe, expect, it } from "vitest";

import { formatDay } from "@/lib/dates";

import {
  clockText,
  currentName,
  dayShift,
  gapFrom,
  isZone,
  offsetText,
  placeName,
  PLACES,
  shortPlace,
  wallAt,
} from "./zones";

describe("places", () => {
  it("only lists zones that exist, once each", () => {
    expect(PLACES.filter(({ zone }) => !isZone(zone))).toEqual([]);
    expect(new Set(PLACES.map(({ zone }) => zone)).size).toBe(PLACES.length);
    expect(isZone("Mars/Base")).toBe(false);
  });

  it("names places", () => {
    expect(placeName("America/Argentina/Buenos_Aires")).toBe("Buenos Aires");
    expect(placeName(currentName("Asia/Calcutta"))).toBe("India (IST)");
    expect(shortPlace("America/New_York")).toBe("New York");
    expect(shortPlace("Asia/Kolkata")).toBe("India");
  });
});

describe("wallAt", () => {
  const noon = Date.UTC(2027, 0, 1, 12);

  it("reads clocks around the world", () => {
    expect(wallAt(noon, "Asia/Kolkata")).toMatchObject({
      minutes: 17 * 60 + 30,
      offset: 330,
    });
    const auckland = wallAt(noon, "Pacific/Auckland");
    expect(formatDay(auckland.day)).toBe("2 Jan 2027");
    expect(dayShift(auckland.day, auckland.day - 1)).toBe("next day");
    const before = wallAt(Date.UTC(2027, 0, 1, 2), "America/New_York");
    expect(formatDay(before.day)).toBe("31 Dec 2026");
    expect(clockText(before.minutes, "12")).toBe("9:00 pm");
  });

  it("follows daylight saving", () => {
    expect(wallAt(noon, "Europe/London").offset).toBe(0);
    expect(wallAt(Date.UTC(2027, 6, 1), "Europe/London").offset).toBe(60);
  });
});

describe("wording", () => {
  it("writes times, offsets and gaps", () => {
    expect([0, 725, 780].map((at) => clockText(at, "12"))).toEqual([
      "12:00 am",
      "12:05 pm",
      "1:00 pm",
    ]);
    expect(clockText(65, "24")).toBe("01:05");
    expect([330, 0, -210].map(offsetText)).toEqual([
      "UTC+5:30",
      "UTC+0",
      "UTC−3:30",
    ]);
    expect(gapFrom(-300, 330)).toBe("10 h 30 min behind");
    expect(gapFrom(345, 330)).toBe("15 min ahead");
    expect(gapFrom(60, 60)).toBe("same time");
  });
});

it("knows the places that changed their rules in 2026, whatever the browser's data", () => {
  const winter = Date.UTC(2027, 0, 15, 12);
  /** Reads a zone's offset in hours in January 2027. */
  const hours = (zone: string) => wallAt(winter, zone).offset / 60;
  expect(
    [
      "America/Vancouver",
      "America/Edmonton",
      "America/Winnipeg",
      "Africa/Casablanca",
      "America/Havana",
    ].map(hours),
  ).toEqual([-7, -6, -5, 0, -4]);
  expect(hours("America/New_York")).toBe(-5);
  expect(wallAt(Date.UTC(2026, 0, 15), "America/Vancouver").offset).toBe(-480);
});
