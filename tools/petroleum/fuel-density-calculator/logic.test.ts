import { describe, expect, it } from "vitest";

import {
  densityAt15,
  expansion,
  fromApi,
  fromRelative,
  glassFactor,
  readingAt,
  toApi,
  toKilograms,
  volumeFactor,
} from "./logic";

describe("volume factors", () => {
  it("matches published examples for table 54B", () => {
    // A formula sheet for ASTM table 54B on pdfcoffee.com, read 2026-12-30.
    for (const [at15, celsius, factor] of [
      [839, 32.5, 0.98515],
      [889, 115.55, 0.91966],
      [903.5, 30.5, 0.988067],
      [819, 26.75, 0.989552],
      [777.5, 9, 1.006412],
      [749, 32, 0.979423],
    ])
      expect(
        Math.abs(volumeFactor(at15, celsius, "products") - factor),
        String(at15),
      ).toBeLessThan(0.00002);
    expect(expansion(777.5, "products")).toBeCloseTo(0.0010708, 7);
  });

  it("passes from petrol to jet fuel without a jump at 787.5 kg/m³", () => {
    expect(volumeFactor(778, 30, "products")).toBeCloseTo(0.98395, 5);
    expect(volumeFactor(785, 40, "products")).toBeCloseTo(0.97517, 5);
    expect(expansion(787.499, "products")).toBeCloseTo(
      expansion(787.5, "products"),
      6,
    );
  });

  it("matches Measurement Canada's table for diesel", () => {
    // Volume correction factors for 840 kg/m³ at 15°C, July 2018.
    for (const [celsius, factor] of [
      [-40, 1.0457],
      [-30, 1.0375],
      [-20, 1.0293],
      [-10, 1.021],
      [0, 1.0126],
      [5, 1.0084],
      [10, 1.0042],
    ])
      expect(
        Math.abs(volumeFactor(840, celsius, "products") - factor),
        String(celsius),
      ).toBeLessThan(0.00006);
  });
});

describe("density at 15°C", () => {
  it("matches the worked example of ASTM D1298 for crude oil", () => {
    expect(glassFactor(25)).toBeCloseTo(0.999768, 9);
    expect(densityAt15(858.29, 25, "crude")).toBeCloseTo(865.2075, 2);
  });

  it("matches an example read from table 53B", () => {
    // R. J. Patel's blog for quality control: 792 at 29°C is 802.2.
    expect(densityAt15(792, 29, "products")).toBeCloseTo(802.2, 1);
  });

  it("goes back to the reading", () => {
    for (const [reading, celsius] of [
      [735, 32],
      [772, 20],
      [815, 38],
      [840, 5],
    ])
      expect(
        readingAt(
          densityAt15(reading, celsius, "products"),
          celsius,
          "products",
        ),
      ).toBeCloseTo(reading, 6);
  });

  it("leaves a reading at 15°C alone", () => {
    expect(densityAt15(745, 15, "products")).toBe(745);
  });
});

describe("API gravity", () => {
  it("matches the worked example of ASTM D1298", () => {
    // 33.2° API read at 77°F is 858.1044 kg/m³ after the glass, then 0.865678 and 31.9556° API.
    const at15 = densityAt15(858.104424, 25, "crude", false);
    const { api, relative } = toApi(at15, "crude");
    expect(relative).toBeCloseTo(0.865678, 4);
    expect(api).toBeCloseTo(31.9556, 1);
  });

  it("knows water and West Texas crude", () => {
    expect(fromApi(10)).toBe(1);
    const { api, barrels } = toApi(
      fromRelative(fromApi(39.6), "crude"),
      "crude",
    );
    expect(api).toBeCloseTo(39.6, 6);
    expect(barrels).toBeCloseTo(7.6, 1);
  });

  it("reads both ways of writing a density", () => {
    expect(toKilograms(0.745)).toBeCloseTo(745, 9);
    expect(toKilograms(745)).toBe(745);
  });
});
