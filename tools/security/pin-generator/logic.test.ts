import { describe, expect, it } from "vitest";

import { generatePins, pinProblems } from "./logic";

describe("pinProblems", () => {
  it.each([
    ["1111", "one digit"],
    ["1234", "counts up or down"],
    ["9876", "counts up or down"],
    ["7890", "counts up or down"],
    ["1212", "repeats"],
    ["123123", "repeats"],
    ["7447", "only two"],
    ["1987", "year"],
    ["2512", "date"],
    ["1225", "date"],
    ["150895", "date"],
    ["950815", "date"],
    ["15081995", "date"],
    ["2580", "shape"],
    ["588857", "three times"],
    ["1004", "favourite"],
  ])("explains %s", (pin, reason) => {
    expect(pinProblems(pin).join(" ")).toContain(reason);
  });

  it("accepts ordinary random PINs", () => {
    for (const pin of ["7294", "8350", "604917", "83920571"])
      expect(pinProblems(pin)).toEqual([]);
  });
});

it("leaves the number of 4-digit PINs that the page mentions", () => {
  const left = Array.from({ length: 10_000 }, (_, index) =>
    String(index).padStart(4, "0"),
  ).filter((pin) => !pinProblems(pin).length);
  expect(left.length).toBe(8650);
});

it("makes different PINs of the right length", () => {
  const pins = generatePins(4, 100, true);
  expect(new Set(pins).size).toBe(100);
  for (const pin of pins) {
    expect(pin).toMatch(/^\d{4}$/);
    expect(pinProblems(pin)).toEqual([]);
  }
  expect(generatePins(12, 3, false).every((pin) => pin.length === 12)).toBe(
    true,
  );
});
