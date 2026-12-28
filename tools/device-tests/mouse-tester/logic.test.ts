import { describe, expect, it } from "vitest";

import {
  pressButton,
  releaseButton,
  reportRate,
  STILL_WHEEL,
  turnWheel,
  usualRate,
  type Clicks,
} from "./logic";

/** Clicks the left button at some moments, each time for a while. */
const clickAt = (times: readonly number[], hold = 60): Clicks =>
  times.reduce<Clicks>(
    (all, time) => releaseButton(pressButton(all, 0, time), 0, time + hold),
    {},
  );

describe("clicks", () => {
  it("accepts a quick double click by hand", () =>
    expect(clickAt([0, 120])[0]).toMatchObject({
      count: 2,
      bounces: 0,
      gap: 120,
    }));
  it("notices a second click that came too soon", () =>
    expect(clickAt([0, 40], 10)[0].bounces).toBe(1));
  it("notices lost contact while dragging", () =>
    expect(clickAt([0, 1010], 1000)[0].bounces).toBe(1));
  it("ignores the release of a button that was pressed elsewhere", () =>
    expect(releaseButton({}, 0, 5)).toEqual({}));
});

describe("wheel", () => {
  /** Turns the wheel by steps that are 40 ms apart. */
  const turn = (steps: readonly number[], gap = 40) =>
    steps.reduce(
      (wheel, y, index) => turnWheel(wheel, { x: 0, y, time: index * gap }),
      STILL_WHEEL,
    );
  it("counts a jump against the direction", () =>
    expect(turn([1, 1, 1, -1, 1, 1])).toMatchObject({
      down: 5,
      up: 1,
      jumps: 1,
    }));
  it("accepts a slow change of direction", () =>
    expect(turn([1, 1, 1, -1, -1], 400).jumps).toBe(0));
  it("counts sideways steps", () =>
    expect(turnWheel(STILL_WHEEL, { x: 5, y: 1, time: 0 }).right).toBe(1));
});

describe("report rate", () => {
  /** Lists moments with the same distance. */
  const every = (gap: number, count = 200) =>
    Array.from({ length: count }, (_, index) => index * gap);
  it("needs enough reports", () =>
    expect(reportRate(every(8, 20))).toBeUndefined());
  it("measures the usual settings", () => {
    expect(reportRate(every(8))).toBe(125);
    expect(reportRate(every(1))).toBe(1000);
  });
  it("leaves out pauses of the hand", () =>
    expect(
      reportRate([...every(2), ...every(2).map((time) => time + 5000)]),
    ).toBe(500));
  it("finds the setting behind a rough value", () => {
    expect(usualRate(973)).toBe(1000);
    expect(usualRate(700)).toBeUndefined();
  });
});

describe("examples on the page", () => {
  it("has the time between reports right", () =>
    expect([1000 / 125, 1000 / 1000]).toEqual([8, 1]));
});
