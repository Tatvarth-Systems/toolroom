import { describe, expect, it } from "vitest";

import { describeCron } from "./describe";
import { parseCron } from "./parse";
import { nextRuns } from "./schedule";

/** Describes an expression, or returns its error. */
const say = (text: string) => {
  const cron = parseCron(text);
  return cron.ok ? describeCron(cron.value) : cron.error;
};

/** Lists the next runs as UTC text, marking times that clocks skip. */
const runs = (
  text: string,
  after = "2026-03-01T00:00:00Z",
  zone = "UTC",
  count = 4,
) => {
  const cron = parseCron(text);
  if (!cron.ok) throw new Error(cron.error);
  return nextRuns(cron.value, Date.parse(after), zone, count).map(
    ({ ms, skipped }) =>
      new Date(ms).toISOString().slice(5, 16) + (skipped ? " skipped" : ""),
  );
};

/** Returns the notes for an expression. */
const notes = (text: string) => {
  const cron = parseCron(text);
  return cron.ok ? cron.value.notes.join(" ") : "";
};

describe("describeCron", () => {
  it.each([
    ["* * * * *", "Every minute"],
    ["*/5 * * * *", "Every 5 minutes"],
    ["0 * * * *", "Every hour, on the hour"],
    ["15 * * * *", "Every hour, at 15 minutes past"],
    ["0 9 * * *", "At 09:00, every day"],
    ["30 9,17 * * 1-5", "At 09:30 and 17:30, on Monday to Friday"],
    [
      "*/15 9-17 * * 1-5",
      "Every 15 minutes, from 09:00 to 17:59, on Monday to Friday",
    ],
    ["0 9-17 * * *", "Every hour from 09:00 to 17:00"],
    ["0 */2 * * *", "Every 2 hours, starting at 00:00"],
    ["0 */6 * * *", "At 00:00, 06:00, 12:00 and 18:00, every day"],
    ["*/7 * * * *", "At 0, 7, 14 … 56 minutes past the hour, every day"],
    ["*/90 * * * *", "Every hour, on the hour"],
    ["0 0 1 * *", "At 00:00, on the 1st"],
    ["0 0 1,15 * *", "At 00:00, on the 1st and 15th"],
    ["0 0 1 * 1", "At 00:00, on the 1st, and also on Monday"],
    [
      "0 0 */2 * 1",
      "At 00:00, on the 1st, 3rd, 5th … 31st, but only if that is Monday",
    ],
    ["0 0 * * 5-7", "At 00:00, on Friday to Sunday"],
    ["0 0 * JAN-MAR SUN", "At 00:00, on Sunday, from January to March"],
    ["0 0 1 1,7 *", "At 00:00, on the 1st, in January and July"],
    ["0 0 L * *", "At 00:00, on the last day of the month"],
    ["0 0 * * 1#2", "At 00:00, on the second Monday of the month"],
    ["*/30 * * * * *", "Every 30 seconds"],
    ["@weekly", "At 00:00, on Sunday"],
  ])("%s", (text, expected) => {
    expect(say(text)).toBe(expected);
  });

  it("explains mistakes", () => {
    expect(say("* * * *")).toContain("has 4");
    expect(say("60 * * * *")).toBe("Minute: 60 is out of range. Use 0 to 59.");
    expect(say("0 22-2 * * *")).toContain("22-23,0-2");
    expect(say("0 9 * * 6-1")).toContain("6-6,0-1");
    expect(say("*/0 * * * *")).toContain("can't be 0");
    expect(say("H * * * *")).toContain("Jenkins");
    expect(say("0 0 * * 5 /usr/bin/x y")).toContain("Leave out the command");
    expect(say("cron(0 12 * * ? *)")).toContain("AWS");
    expect(say("@reboot")).toContain("starts");
    expect(say("0 9 * * mon,")).toContain("comma");
    expect(say("0 9 * foo *")).toContain('"foo"');
  });
});

describe("notes", () => {
  it("warns about rules that surprise people", () => {
    expect(notes("0 0 1 * 1")).toContain("either one matches");
    expect(notes("0 0 */2 * 1")).toContain("only when both match");
    expect(notes("*/7 * * * *")).toContain("starts again at 0 every hour");
    expect(notes("*/90 * * * *")).toContain("only ever matches 0");
    expect(notes("0 0 L * *")).toContain("extras");
    expect(notes("0 0 9 * * 1")).toContain("Quartz");
    expect(notes("*/15 9-17 * * 1-5")).toBe("");
  });
});

describe("nextRuns", () => {
  it("finds runs in order", () => {
    expect(runs("*/15 9-17 * * 1-5")).toEqual([
      "03-02T09:00",
      "03-02T09:15",
      "03-02T09:30",
      "03-02T09:45",
    ]);
    expect(runs("0 0 * * *")).toEqual([
      "03-02T00:00",
      "03-03T00:00",
      "03-04T00:00",
      "03-05T00:00",
    ]);
  });

  it("combines the day fields the way cron does", () => {
    expect(runs("0 0 3 * 1")).toEqual([
      "03-02T00:00",
      "03-03T00:00",
      "03-09T00:00",
      "03-16T00:00",
    ]);
    // Mondays in March 2026: 2, 9, 16, 23, 30; only the odd dates count.
    expect(runs("0 0 */2 * 1")).toEqual([
      "03-09T00:00",
      "03-23T00:00",
      "04-13T00:00",
      "04-27T00:00",
    ]);
  });

  it("runs daily when a full day field without a star stands beside another", () => {
    expect(runs("0 0 1-31 * 1", undefined, "UTC", 3)).toEqual([
      "03-02T00:00",
      "03-03T00:00",
      "03-04T00:00",
    ]);
    expect(say("0 0 1-31 * 1")).toBe(say("0 0 * * *"));
    expect(say("0 0 1 * 0-6")).toBe(say("0 0 * * *"));
  });

  it("handles leap days, impossible dates and special days", () => {
    expect(runs("0 0 29 2 *", undefined, "UTC", 1)).toEqual(["02-29T00:00"]);
    expect(runs("0 0 31 2 *")).toEqual([]);
    expect(runs("0 0 L * *", undefined, "UTC", 2)).toEqual([
      "03-31T00:00",
      "04-30T00:00",
    ]);
    expect(runs("0 0 * * 5L", undefined, "UTC", 2)).toEqual([
      "03-27T00:00",
      "04-24T00:00",
    ]);
    // 15 March and 15 August 2026 fall on a weekend.
    expect(runs("0 0 15W 3,8 *", undefined, "UTC", 2)).toEqual([
      "03-16T00:00",
      "08-14T00:00",
    ]);
  });

  it("uses the time zone and its clock changes", () => {
    expect(runs("0 9 * * *", undefined, "Asia/Kolkata", 1)).toEqual([
      "03-01T03:30",
    ]);
    const zone = "America/New_York";
    expect(runs("30 2 * * *", "2026-03-07T12:00:00Z", zone, 2)).toEqual([
      "03-08T07:30 skipped",
      "03-09T06:30",
    ]);
    expect(runs("0 * * * *", "2026-03-08T05:30:00Z", zone, 3)).toEqual([
      "03-08T06:00",
      "03-08T07:00",
      "03-08T08:00",
    ]);
    expect(runs("30 1 * * *", "2026-10-31T12:00:00Z", zone, 2)).toEqual([
      "11-01T05:30",
      "11-02T06:30",
    ]);
    expect(runs("0,30 * * * *", "2026-11-01T04:30:00Z", zone, 5)).toEqual([
      "11-01T05:00",
      "11-01T05:30",
      "11-01T06:00",
      "11-01T06:30",
      "11-01T07:00",
    ]);
    expect(runs("*/30 1 * * *", "2026-11-01T04:30:00Z", zone, 4)).toEqual([
      "11-01T05:00",
      "11-01T05:30",
      "11-01T06:00",
      "11-01T06:30",
    ]);
  });

  it("is quick even with seconds", () => {
    const start = performance.now();
    runs("* * * * * *", "2026-11-01T04:30:00Z", "America/New_York", 10);
    runs("0 0 30 2 *", undefined, "America/New_York");
    expect(performance.now() - start).toBeLessThan(1500);
  });
});
