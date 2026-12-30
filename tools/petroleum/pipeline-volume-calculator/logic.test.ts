import { expect, it } from "vitest";

import { gasHeld, lineFill, movement, writeHours } from "./logic";

const section = { diameter: 1020, wall: 10, length: 10 };

it("finds line fill and movement", () => {
  // 1 m inside: 785.4 m³ for each km.
  expect(lineFill(section).perKm).toBeCloseTo(785.398, 3);
  const { speed, hours, batchKm } = movement(section, 7853.98, 785.398);
  expect(hours).toBeCloseTo(1, 5);
  expect(speed).toBeCloseTo(10_000 / 3600, 4);
  expect(batchKm).toBeCloseTo(1, 5);
});

it("finds the gas in a section", () => {
  const empty = gasHeld(1000, 0, 15, 0.6)!;
  expect(empty.volume).toBeCloseTo(1000 / empty.z, 6);
  // Methane at 50 bar absolute and 25 °C holds 0.9175 of ideal, by CoolProp.
  const full = gasHeld(1000, 50 - 1.01325, 25, 0.554)!;
  const ideal = (1000 * 50 * 288.15) / 1.01325 / 298.15;
  expect(Math.abs((full.volume * 0.9175) / ideal - 1)).toBeLessThan(0.02);
});

it("writes durations", () => {
  expect(writeHours(0.5)).toBe("30 min");
  expect(writeHours(25.25)).toBe("1 d 1 h 15 min");
  expect(writeHours(24)).toBe("1 d 0 h 0 min");
});
