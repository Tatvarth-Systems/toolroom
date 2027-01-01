import { describe, expect, it } from "vitest";

import { convert, readMeasure, unitById } from "../_kit/units";
import {
  DATA_UNITS,
  dataExtras,
  transferSeconds,
  waitingTime,
  windowsSize,
} from "./logic";

/** Converts between two unit ids. */
const between = (value: number, from: string, to: string): number =>
  convert(value, unitById(DATA_UNITS, from), unitById(DATA_UNITS, to));

describe("data-size-converter", () => {
  // Published figures, and every worked example used in the article.
  it.each([
    [1, "tb", "gib", 931.323],
    [1, "gib", "b", 1073741824],
    [1, "gb", "mb", 1000],
    [1, "gib", "mib", 1024],
    [100, "mbit", "mb", 12.5],
    [512, "gb", "gib", 476.837],
    [1, "mb", "mbit", 8],
  ] as const)("%d %s to %s", (value, from, to, expected) => {
    const result = between(value, from, to);
    expect(Math.abs(result / expected - 1)).toBeLessThan(1e-4);
    expect(between(result, to, from) / value).toBeCloseTo(1, 9);
  });

  it("has unique unit ids and symbols", () => {
    expect(new Set(DATA_UNITS.map((u) => u.id)).size).toBe(DATA_UNITS.length);
    expect(new Set(DATA_UNITS.map((u) => u.symbol)).size).toBe(
      DATA_UNITS.length,
    );
  });
});

describe("downloads and Windows sizes", () => {
  it("works out transfer times", () => {
    expect(waitingTime(transferSeconds(5e9, 100))).toBe("6 min 40 s");
    expect(waitingTime(transferSeconds(10e9, 100))).toBe("13 min 20 s");
    expect(waitingTime(0.4)).toBe("under 1 second");
    expect(waitingTime(3600)).toBe("1 h");
    expect(waitingTime(90061)).toBe("1 d 1 h");
  });

  it("labels binary sizes the way Windows does", () => {
    expect(windowsSize(1e12)).toBe("931.32 GB");
    expect(windowsSize(500)).toBe("500 bytes");
    expect(windowsSize(1024 ** 2)).toBe("1 MB");
  });

  it("leaves the download out without a speed, and everything out at zero", () => {
    expect(dataExtras(1e9)).toHaveLength(1);
    expect(dataExtras(1e9, 100)).toHaveLength(2);
    expect(dataExtras(0, 100)).toEqual([]);
  });

  it("reads typed sizes as bytes, not bits", () => {
    const id = (text: string) =>
      readMeasure(text, DATA_UNITS, DATA_UNITS[0]).measure?.unit.id;
    expect(id("700 mb")).toBe("mb");
    expect(id("1.5TB")).toBe("tb");
    expect(id("4 GiB")).toBe("gib");
  });
});

it.each([
  ["100 Mb", "mbit"],
  ["100 MB", "mb"],
  ["100 mb", "mb"],
  ["1 Gb", "gbit"],
])("reads the unit in %s", (text, id) =>
  expect(readMeasure(text, DATA_UNITS, DATA_UNITS[0]).measure?.unit.id).toBe(
    id,
  ),
);
