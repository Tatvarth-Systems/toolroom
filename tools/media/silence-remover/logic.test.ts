import { describe, expect, it } from "vitest";

import type { Block } from "../_kit/blocks";
import { keepRanges } from "../_kit/keep-ranges";
import { findPauses, keepBetween, suggestThreshold } from "./logic";

/** Writes levels from pairs of seconds and decibels. */
const levels = (...parts: [number, number][]) =>
  Float32Array.from(
    parts.flatMap(([seconds, level]) =>
      Array<number>(Math.round(seconds * 100)).fill(level),
    ),
  );

const TALK = levels(
  [1, -80],
  [2, -20],
  [0.2, -70],
  [1, -20],
  [2, -75],
  [1, -20],
  [1, -90],
);
const PAUSES = [
  { start: 0, end: 1 },
  { start: 4.2, end: 6.2 },
  { start: 7.2, end: 8.2 },
];

/** Rounds ranges for comparing. */
const round = (ranges: { start: number; end: number }[]) =>
  ranges.map(({ start, end }) => ({
    start: Math.round(start * 1000) / 1000,
    end: Math.round(end * 1000) / 1000,
  }));

describe("findPauses", () => {
  it("finds long quiet stretches and leaves short ones alone", () => {
    expect(round(findPauses(TALK, 8.2, -45, 0.5))).toEqual(PAUSES);
  });

  it("finds nothing in steady sound", () => {
    expect(findPauses(levels([3, -20]), 3, -45, 0.5)).toEqual([]);
  });
});

describe("keepBetween", () => {
  it("leaves a rest of each pause", () => {
    expect(
      round(keepBetween(PAUSES, 8.2, { leave: 0.4, endsOnly: false })),
    ).toEqual([
      { start: 0.8, end: 4.4 },
      { start: 6, end: 7.4 },
    ]);
  });

  it("can touch only the start and the end", () => {
    expect(
      round(keepBetween(PAUSES, 8.2, { leave: 0, endsOnly: true })),
    ).toEqual([{ start: 1, end: 7.2 }]);
  });

  it("keeps everything without pauses and nothing of pure silence", () => {
    const options = { leave: 0, endsOnly: false };
    expect(keepBetween([], 5, options)).toEqual([{ start: 0, end: 5 }]);
    expect(keepBetween([{ start: 0, end: 5 }], 5, options)).toEqual([]);
  });
});

describe("suggestThreshold", () => {
  it("lies between noise and voice", () => {
    const noisy = suggestThreshold(levels([2, -50], [5, -18]));
    expect(noisy).toBeGreaterThan(-48);
    expect(noisy).toBeLessThan(-25);
  });

  it("stays below sound that never pauses", () => {
    expect(suggestThreshold(levels([60, -21.07]))).toBeLessThan(-25);
  });

  it("finds the few gaps of an album if told that they are rare", () => {
    const side = levels([240, -15], [2, -55], [240, -12]);
    const limit = suggestThreshold(side, 0.003);
    expect(limit).toBeGreaterThan(-54);
    expect(limit).toBeLessThan(-25);
  });
});

describe("keepRanges", () => {
  it("keeps many parts in one pass, with soft seams", async () => {
    const blocks: Block[] = Array.from({ length: 10 }, () => [
      new Float32Array(1000).fill(1),
    ]);
    const made = keepRanges(
      { sampleRate: 1000, channels: 1, duration: 10, blocks },
      [
        { start: 0, end: 0.5 },
        { start: 0.6, end: 0.7 },
        { start: 1.5, end: 4.25 },
        { start: 9, end: 10 },
      ],
    );
    const all: number[] = [];
    for await (const [samples] of made.blocks) all.push(...samples);
    expect(all).toHaveLength(4350);
    expect(made.duration).toBeCloseTo(4.35);
    expect(all[0]).toBe(1);
    expect(all.at(-1)).toBe(1);
    expect(all[499]).toBeLessThan(0.2);
    expect(all[550]).toBe(1);
    expect(all[600]).toBeLessThan(0.2);
  });
});
