import { describe, expect, it } from "vitest";

import { elapsed, lap, lapRows, preciseText, RESET, toggle } from "./logic";

describe("stopwatch", () => {
  it("adds up runs and leaves out the stops", () => {
    const stopped = toggle(toggle(RESET, 1000), 4000);
    expect(elapsed(stopped, 99_999)).toBe(3000);
    expect(elapsed(toggle(stopped, 10_000), 12_500)).toBe(5500);
  });

  it("marks laps while running", () => {
    const running = lap(lap(toggle(RESET, 0), 70_000), 145_000);
    expect(running.laps).toEqual([70_000, 145_000]);
    expect(running.since).toBe(0);
  });

  it("matches the laps in the article", () => {
    const rows = lapRows([70_000, 145_000, 212_000]);
    expect(rows.map(({ time, mark }) => [preciseText(time), mark])).toEqual([
      ["1:10.00", undefined],
      ["1:15.00", "slowest"],
      ["1:07.00", "fastest"],
    ]);
  });

  it("marks nothing for few or equal laps", () => {
    expect(lapRows([1000, 3000]).some(({ mark }) => mark)).toBe(false);
    expect(lapRows([1000, 2000, 3000]).some(({ mark }) => mark)).toBe(false);
  });

  it("writes hundredths without rounding up", () => {
    expect([0, 999, 61_059, 3_600_000].map(preciseText)).toEqual([
      "0:00.00",
      "0:00.99",
      "1:01.05",
      "1:00:00.00",
    ]);
  });
});
