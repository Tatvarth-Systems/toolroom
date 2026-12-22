import { describe, expect, it } from "vitest";

import {
  begin,
  clockOf,
  extend,
  IDLE,
  leftOf,
  leftText,
  pause,
  resume,
  settle,
} from "./countdown";

describe("countdown", () => {
  const started = begin(60_000, 1000);

  it("depends only on the clock, not on how often it is asked", () => {
    expect(leftOf(started, 1000)).toBe(60_000);
    expect(leftOf(started, 41_000)).toBe(20_000);
    expect(leftOf(started, 999_999)).toBe(0);
  });

  it("keeps its place over a pause", () => {
    const held = pause(started, 21_000);
    expect(leftOf(held, 500_000)).toBe(40_000);
    expect(leftOf(resume(held, 500_000), 510_000)).toBe(30_000);
    expect(pause(IDLE, 0)).toBe(IDLE);
    expect(resume(started, 0)).toBe(started);
  });

  it("finishes at the moment it was due, even when noticed late", () => {
    expect(settle(started, 60_999)).toBe(started);
    expect(settle(started, 90_000)).toEqual({
      status: "done",
      endedAt: 61_000,
      total: 60_000,
    });
  });

  it("adds time in any state", () => {
    expect(leftOf(extend(started, 5000, 1000), 1000)).toBe(65_000);
    expect(leftOf(extend(pause(started, 1000), 5000, 9000), 0)).toBe(65_000);
    const again = extend(settle(started, 90_000), 5000, 90_000);
    expect(leftOf(again, 91_000)).toBe(4000);
    expect(extend(IDLE, 5000, 0)).toBe(IDLE);
  });
});

describe("clock text", () => {
  it("rounds time left up and time passed down", () => {
    expect([60_000, 59_001, 1, 0].map(leftText)).toEqual([
      "1:00",
      "1:00",
      "0:01",
      "0:00",
    ]);
    expect(clockOf(3_723_999)).toBe("1:02:03");
  });
});
