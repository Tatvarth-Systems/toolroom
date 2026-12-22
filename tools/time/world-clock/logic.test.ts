import { describe, expect, it } from "vitest";

import { isDaytime, readPlaces, writePlaces } from "./logic";

describe("places in a link", () => {
  it("come back as they were written", () => {
    const zones = ["Asia/Kolkata", "America/New_York", "Etc/GMT+5"];
    expect(readPlaces(writePlaces(zones))).toEqual(zones);
    expect(readPlaces(`places=${encodeURIComponent(zones.join(","))}`)).toEqual(
      zones,
    );
  });

  it("drop unknown, repeated and surplus zones", () => {
    expect(
      readPlaces("places=Asia/Calcutta,Asia/Kolkata,<b>,Mars/Base"),
    ).toEqual(["Asia/Kolkata"]);
    expect(readPlaces("places=nowhere")).toBeUndefined();
    expect(readPlaces("faq")).toBeUndefined();
    expect(readPlaces("places=%E0%A4%A")).toBeUndefined();
    expect(
      readPlaces(writePlaces(Intl.supportedValuesOf("timeZone"))),
    ).toHaveLength(12);
  });
});

describe("isDaytime", () => {
  it("runs from 6 to 6", () =>
    expect([359, 360, 1079, 1080].map(isDaytime)).toEqual([
      false,
      true,
      true,
      false,
    ]));
});
