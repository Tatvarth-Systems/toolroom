import { describe, expect, it } from "vitest";

import {
  createTicker,
  nameTempo,
  readTaps,
  tempoOfBar,
  type Plan,
} from "./logic";

const PLAN: Plan = {
  tempo: 120,
  beats: ["strong", "normal", "silent"],
  parts: 2,
};

describe("createTicker", () => {
  it("counts beats and their parts in time", () => {
    const ticker = createTicker(1);
    const ticks = Array.from({ length: 7 }, () => ticker.take(PLAN));
    expect(ticks.map(({ time }) => time)).toEqual([
      1, 1.25, 1.5, 1.75, 2, 2.25, 2.5,
    ]);
    expect(ticks.map(({ beat, part }) => `${beat}.${part}`)).toEqual([
      "0.0",
      "0.1",
      "1.0",
      "1.1",
      "2.0",
      "2.1",
      "0.0",
    ]);
    expect(ticks[4].stress).toBe("silent");
  });

  it("follows a plan that changes", () => {
    const ticker = createTicker(0);
    for (let count = 0; count < 5; count += 1) ticker.take(PLAN);
    const tick = ticker.take({ ...PLAN, beats: ["strong"], parts: 1 });
    expect(tick).toMatchObject({ beat: 0, part: 0, stress: "strong" });
  });

  it("doesn't drift over an hour", () => {
    const ticker = createTicker(0);
    const plan: Plan = { tempo: 97, beats: ["strong"], parts: 1 };
    for (let count = 0; count < 97 * 60; count += 1) ticker.take(plan);
    expect(ticker.next()).toBeCloseTo(3600, 6);
  });
});

describe("tempo", () => {
  it("gets faster after some bars, up to a limit", () => {
    const plan = { ...PLAN, training: { by: 5, every: 4, upTo: 128 } };
    expect([0, 3, 4, 8, 40].map((bar) => tempoOfBar(plan, bar))).toEqual([
      120, 120, 125, 128, 128,
    ]);
  });

  it("is read from taps, and a pause starts anew", () => {
    expect(readTaps([1])).toBeUndefined();
    expect(readTaps([0, 0.5, 1, 1.5])).toBe(120);
    expect(readTaps([0, 0.5, 1, 9, 10, 11])).toBe(60);
    expect(readTaps([0, 0.01])).toBe(300);
  });

  it("has a name", () => {
    expect([30, 60, 100, 120, 199, 240].map(nameTempo)).toEqual([
      "Grave",
      "Larghetto",
      "Andante",
      "Allegro",
      "Presto",
      "Prestissimo",
    ]);
  });
});
