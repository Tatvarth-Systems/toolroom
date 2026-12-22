import { describe, expect, it } from "vitest";

import { parseDateLoose } from "./dates";

describe("parseDateLoose", () => {
  it.each([
    ["2026-01-31", "2026-01-31"],
    ["2026/1/5", "2026-01-05"],
    ["2026-01-31T10:30:00Z", "2026-01-31 10:30:00"],
    ["31/01/2026", "2026-01-31"],
    ["31-01-26", "2026-01-31"],
    ["5.1.1999", "1999-01-05"],
    ["1-Jan-26", "2026-01-01"],
    ["01 January 2026", "2026-01-01"],
    ["31st Jan, 2026", "2026-01-31"],
    ["Jan 31, 2026", "2026-01-31"],
    ["Sept 3 2026", "2026-09-03"],
    ["Friday, 30 January 2026", "2026-01-30"],
    ["31/01/2026 10:30 PM", "2026-01-31 22:30"],
    ["31/01/2026 12:05 am", "2026-01-31 00:05"],
    ["15/08/47", "2047-08-15"],
    ["15/08/68", "1968-08-15"],
  ])("reads %s", (input, expected) => {
    expect(parseDateLoose(input)).toBe(expected);
  });

  it("reads month-first dates when asked", () => {
    expect(parseDateLoose("01/31/2026", "mdy")).toBe("2026-01-31");
    expect(parseDateLoose("01/31/2026", "dmy")).toBeNull();
  });

  it.each([
    "",
    "31/02/2026",
    "hello",
    "2026",
    "12345",
    "Jab 3 2026",
    "31/01/2026 25:00",
    "31/01/2026 13:00 PM",
  ])("rejects %s", (input) => {
    expect(parseDateLoose(input)).toBeNull();
  });
});
