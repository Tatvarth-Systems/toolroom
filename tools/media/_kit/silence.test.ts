import { describe, expect, it } from "vitest";

import type { Block } from "./blocks";
import { coverSound, openness } from "./silence";

/** Covers a part of a steady sound that arrives in two pieces. */
const cover = async (beep: boolean): Promise<Float32Array> => {
  const blocks: Block[] = [
    [new Float32Array(1000).fill(0.5)],
    [new Float32Array(1000).fill(0.5)],
  ];
  const all: number[] = [];
  const sound = { sampleRate: 1000, channels: 1, duration: 2, blocks };
  for await (const [samples] of coverSound(
    sound,
    [{ start: 0.9, end: 1.2 }],
    beep,
  ))
    all.push(...samples);
  return Float32Array.from(all);
};

describe("coverSound", () => {
  it("makes the marked part silent and leaves the rest alone", async () => {
    const made = await cover(false);
    expect(made).toHaveLength(2000);
    expect(made.subarray(0, 890).every((value) => value === 0.5)).toBe(true);
    expect(made.subarray(900, 1201).every((value) => value === 0)).toBe(true);
    expect(made.subarray(1210).every((value) => value === 0.5)).toBe(true);
  });

  it("never lets the original through under a beep", async () => {
    const made = await cover(true);
    expect(Math.max(...made.subarray(900, 1201))).toBeLessThanOrEqual(0.2);
  });

  it("opens softly at the edges", () => {
    const ranges = [{ start: 1, end: 2 }];
    expect(openness(0.9975, ranges)).toBeCloseTo(0.5);
    expect(openness(1.5, ranges)).toBe(0);
    expect(openness(3, ranges)).toBe(1);
  });
});
