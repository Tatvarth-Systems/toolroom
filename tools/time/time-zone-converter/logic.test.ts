import { describe, expect, it } from "vitest";

import { clockText, dayShift, gapFrom } from "../_kit/zones";
import { convertTime } from "./logic";

/** Writes a conversion the way the article does. */
const read = (date: string, time: string, from: string, to: string): string => {
  const {
    from: here,
    to: [there],
  } = convertTime(date, time, from, [to])!;
  const shift = dayShift(there.day, here.day);
  return clockText(there.minutes, "12") + (shift && `, ${shift}`);
};

const INDIA = "Asia/Kolkata";

describe("convertTime", () => {
  // The table in the article.
  it.each([
    ["Europe/London", "4:00 am", "5:00 am"],
    ["America/New_York", "11:00 pm, previous day", "12:00 am"],
    ["America/Los_Angeles", "8:00 pm, previous day", "9:00 pm, previous day"],
    ["Asia/Dubai", "8:00 am", "8:00 am"],
    ["Asia/Singapore", "12:00 pm", "12:00 pm"],
    ["Australia/Sydney", "3:00 pm", "2:00 pm"],
  ])("9:30 am in India is right in %s", (zone, january, july) => {
    expect(read("2027-01-13", "09:30", INDIA, zone)).toBe(january);
    expect(read("2027-07-14", "09:30", INDIA, zone)).toBe(july);
  });

  it("follows the date for a call from New York", () => {
    expect(read("2027-01-13", "09:00", "America/New_York", INDIA)).toBe(
      "7:30 pm",
    );
    expect(read("2027-07-14", "09:00", "America/New_York", INDIA)).toBe(
      "6:30 pm",
    );
    expect(read("2027-01-13", "12:00", "UTC", INDIA)).toBe("5:30 pm");
  });

  it("matches the weeks when clocks disagree", () => {
    /** Hours and minutes from London to New York at noon on a date. */
    const gap = (date: string): string => {
      const { from, to } = convertTime(date, "12:00", "Europe/London", [
        "America/New_York",
      ])!;
      return gapFrom(to[0].offset, from.offset);
    };
    expect(
      ["2027-03-13", "2027-03-14", "2027-03-27", "2027-03-28"].map(gap),
    ).toEqual(["5 h behind", "4 h behind", "4 h behind", "5 h behind"]);
    expect(
      ["2027-10-30", "2027-10-31", "2027-11-06", "2027-11-07"].map(gap),
    ).toEqual(["5 h behind", "4 h behind", "4 h behind", "5 h behind"]);
  });

  it("notes missing and repeated hours, and rejects bad dates", () => {
    expect(
      convertTime("2027-03-14", "02:30", "America/New_York", [])?.note,
    ).toBe("skipped");
    expect(
      convertTime("2027-11-07", "01:30", "America/New_York", [])?.note,
    ).toBe("twice");
    expect(convertTime("2027-02-30", "10:00", INDIA, [])).toBeUndefined();
  });
});
