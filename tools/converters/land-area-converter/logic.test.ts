import { describe, expect, it } from "vitest";

import { convert, readMeasure, unitById } from "../_kit/units";
import { CUSTOM_REGION, landUnits, REGIONS } from "./logic";

/** Converts between two land units in a region. */
const between = (
  region: string,
  value: number,
  from: string,
  to: string,
): number => {
  const units = landUnits(region);
  return convert(value, unitById(units, from), unitById(units, to));
};

describe("landUnits", () => {
  it.each([
    ["bihar", 1, "acre", "bigha", 1.6],
    ["bihar", 1, "katha", "sqft", 1361.25],
    ["bihar", 1, "katha", "dhur", 20],
    ["west-bengal", 1, "acre", "bigha", 3.025],
    ["west-bengal", 1, "katha", "sqft", 720],
    ["west-bengal", 1, "katha", "chatak", 16],
    ["assam", 1, "katha", "sqft", 2880],
    ["assam", 1, "katha", "lecha", 20],
    ["gujarat", 1, "acre", "bigha", 2.5],
    ["gujarat", 1, "bigha", "guntha", 16],
    ["rajasthan-pucca", 1, "bigha", "biswa", 20],
    ["bihar", 1, "acre", "guntha", 40],
    ["bihar", 1, "acre", "cent", 100],
    ["bihar", 1, "acre", "kanal", 8],
    ["bihar", 1, "acre", "marla", 160],
    ["bihar", 1, "acre", "gaj", 4840],
    ["bihar", 1, "acre", "sqm", 4046.8564224],
    ["bihar", 1, "hectare", "sqm", 10000],
    ["bihar", 1, "guntha", "sqm", 101.17141],
  ])("%s: %d %s to %s", (region, value, from, to, expected) => {
    expect(between(region, value, from, to)).toBeCloseTo(expected, 4);
  });

  it("uses a typed bigha size, and leaves bigha out until there is one", () => {
    const hasBigha = (size?: number) =>
      landUnits(CUSTOM_REGION, size).some((unit) => unit.id === "bigha");
    expect(hasBigha()).toBe(false);
    expect(hasBigha(9000)).toBe(true);
    const units = landUnits(CUSTOM_REGION, 9000);
    expect(
      convert(2, unitById(units, "bigha"), unitById(units, "sqft")),
    ).toBeCloseTo(18000, 6);
  });

  it("gives every region unique unit ids", () => {
    for (const { id } of REGIONS) {
      const ids = landUnits(id).map((unit) => unit.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("reads units typed together", () => {
    const units = landUnits("bihar");
    const { measure } = readMeasure("2 acre 10 guntha", units, units[0]);
    expect(measure?.value).toBeCloseTo(2.25, 10);
    expect(measure?.unit.id).toBe("acre");
  });
});

it("reads lessa as another spelling of lecha", () => {
  const units = landUnits("assam");
  expect(readMeasure("5 lessa", units, units[0]).measure?.unit.id).toBe(
    "lecha",
  );
});
