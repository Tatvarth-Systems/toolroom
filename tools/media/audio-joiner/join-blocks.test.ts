import { describe, expect, it } from "vitest";

import type { Sound } from "../_kit/blocks";
import {
  blendLength,
  chainSounds,
  joinedLength,
  type Between,
} from "./join-blocks";

const RATE = 1000;

/** Makes a steady sound that arrives in pieces of 70 samples. */
const steady = (seconds: number, value: number) => async (): Promise<Sound> => {
  const all = new Float32Array(seconds * RATE).fill(value);
  const blocks = [];
  for (let at = 0; at < all.length; at += 70)
    blocks.push([all.subarray(at, at + 70)]);
  return { sampleRate: RATE, channels: 1, duration: seconds, blocks };
};

/** Joins steady sounds of 0.5, 0.25 and 0.5. */
const join = async (between: Between, durations = [2, 1, 2]) => {
  const values = [0.5, 0.25, 0.5];
  const made: number[] = [];
  for await (const [samples] of chainSounds(
    durations.map((seconds, index) => steady(seconds, values[index])),
    {
      channels: 1,
      sampleRate: RATE,
      between,
      overlap: blendLength(between, durations),
    },
  ))
    made.push(...samples);
  expect(made).toHaveLength(
    Math.round(joinedLength(durations, between) * RATE),
  );
  return made;
};

describe("chainSounds", () => {
  it("plays one after another", async () => {
    const made = await join({ how: "cut" });
    expect(made[1999]).toBe(0.5);
    expect(made[2000]).toBe(0.25);
    expect(made[3000]).toBe(0.5);
  });

  it("puts pauses in between, but not at the end", async () => {
    const made = await join({ how: "pause", seconds: 1 });
    expect(made).toHaveLength(7000);
    expect(made.slice(2000, 3000).every((value) => value === 0)).toBe(true);
    expect(made[3000]).toBe(0.25);
    expect(made.at(-1)).toBe(0.5);
  });

  it("blends the end into the next start", async () => {
    const made = await join({ how: "blend", seconds: 0.4 });
    expect(made).toHaveLength(4200);
    expect(made[1599]).toBe(0.5);
    expect(made[1800]).toBeCloseTo((0.5 + 0.25) * Math.SQRT1_2, 2);
    expect(made[2100]).toBe(0.25);
    expect(made[3000]).toBe(0.5);
  });

  it("shortens the blend for short recordings", async () => {
    expect(blendLength({ how: "blend", seconds: 5 }, [2, 1, 2])).toBe(0.5);
    expect(await join({ how: "blend", seconds: 5 })).toHaveLength(4000);
  });
});
