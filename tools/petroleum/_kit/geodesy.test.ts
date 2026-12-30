import { describe, expect, it } from "vitest";

import {
  between,
  distance,
  fromUtm,
  lineLength,
  project,
  ringArea,
  toUtm,
  utmBand,
  utmZone,
  type Position,
} from "./geodesy";

/** Makes a position from a pair. */
const at = (latitude: number, longitude: number): Position => ({
  latitude,
  longitude,
});

describe("distances", () => {
  it("match PROJ on WGS 84", () => {
    // Worked out with pyproj 3 (GeographicLib) on 2026-12-30.
    for (const [from, to, metres] of [
      [at(21.1458, 79.0882), at(21.2, 79.15), 8786.455],
      [at(28.6139, 77.209), at(19.076, 72.8777), 1144526.443],
      [at(-41.32, 174.81), at(40.96, -5.5), 19959679.267],
      [at(0, 0), at(0, 10), 1113194.908],
      [at(60, 179.5), at(60.2, -179.5), 59927.438],
    ] as const)
      expect(Math.abs(distance(from, to) - metres)).toBeLessThan(0.002);
  });

  it("are zero for the same place and finite for opposite ones", () => {
    expect(distance(at(21, 79), at(21, 79))).toBe(0);
    expect(distance(at(0, 0), at(0.5, 179.9))).toBeGreaterThan(19_900_000);
  });

  it("add up along a line", () =>
    expect(lineLength([at(0, 0), at(0, 5), at(0, 10)])).toBeCloseTo(
      1113194.908,
      2,
    ));
});

describe("areas", () => {
  it("match PROJ", () => {
    const plot = [
      at(21.1458, 79.0882),
      at(21.1467, 79.0882),
      at(21.1467, 79.0893),
      at(21.1458, 79.0893),
    ];
    expect(ringArea(plot)).toBeCloseTo(11385.2387, 2);
    expect(ringArea([...plot].reverse())).toBeCloseTo(11385.2387, 2);
    const district = [
      at(20, 75),
      at(20.5, 75.1),
      at(20.4, 75.7),
      at(19.9, 75.5),
    ];
    expect(ringArea(district) / 3355454838.888).toBeCloseTo(1, 4);
  });

  it("work across the date line and for too few corners", () => {
    const here = ringArea([at(10, 0), at(10, 1), at(11, 1), at(11, 0)]);
    const there = ringArea([
      at(10, 179.5),
      at(10, -179.5),
      at(11, -179.5),
      at(11, 179.5),
    ]);
    expect(there / here).toBeCloseTo(1, 9);
    expect(ringArea([at(1, 1), at(2, 2)])).toBe(0);
  });
});

describe("points on a line", () => {
  it("lie a share of the way along", () => {
    const [a, b] = [at(21, 79), at(21.4, 79.6)];
    const third = between(a, b, 0.3);
    expect(distance(a, third) / distance(a, b)).toBeCloseTo(0.3, 3);
    expect(between(a, a, 0.5)).toEqual(a);
  });

  it("are found again with their distance to the side", () => {
    const [a, b] = [at(21, 79), at(21, 79.01)];
    // North of a line that runs east is its left side.
    const spot = project(at(21.0009, 79.004), a, b);
    expect(spot.share).toBeCloseTo(0.4, 6);
    expect(spot.side).toBeCloseTo(-99.65, 1);
    expect(spot.away).toBeCloseTo(99.65, 1);
    expect(project(at(21, 78.9), a, b).share).toBe(0);
  });
});

describe("UTM", () => {
  const places = [
    [at(21.1458, 79.0882), 44, "Q", 301475.049, 2339478.989],
    [at(28.6139, 77.209), 43, "R", 715980.294, 3167204.82],
    [at(33.3, 44.4), 38, "S", 444140.545, 3684706.356],
    [at(-33.8688, 151.2093), 56, "H", 334368.634, 6250948.345],
    [at(60.39, 5.32), 32, "V", 297230.22, 6700510.175],
  ] as const;

  it("matches PROJ", () => {
    for (const [place, zone, band, easting, northing] of places) {
      const utm = toUtm(place)!;
      expect(utm.zone).toBe(zone);
      expect(utmBand(place.latitude)).toBe(band);
      expect(Math.abs(utm.easting - easting)).toBeLessThan(0.002);
      expect(Math.abs(utm.northing - northing)).toBeLessThan(0.002);
    }
  });

  it("goes back to the same place", () => {
    for (const [place] of places) {
      const back = fromUtm(toUtm(place)!);
      expect(back.latitude).toBeCloseTo(place.latitude, 9);
      expect(back.longitude).toBeCloseTo(place.longitude, 9);
    }
  });

  it("knows its odd zones and its ends", () => {
    expect(utmZone(at(75, 10))).toBe(33);
    expect(utmZone(at(0, 180))).toBe(60);
    expect(utmBand(84)).toBe("X");
    expect(toUtm(at(85, 10))).toBeUndefined();
  });
});
