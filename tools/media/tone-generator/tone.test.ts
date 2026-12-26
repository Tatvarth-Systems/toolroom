import { describe, expect, it } from "vitest";

import { findPitch } from "../_kit/pitch";
import { pitchAt, toneBlocks, type Shape, type Tone } from "./tone";

const TONE: Tone = {
  shape: "sine",
  from: 440,
  to: 440,
  seconds: 1.5,
  volume: 0.5,
  side: "both",
};

describe("toneBlocks", () => {
  it("makes every shape at the right pitch and loudness", () => {
    for (const shape of ["sine", "triangle", "square", "sawtooth"] as Shape[]) {
      const blocks = [...toneBlocks({ ...TONE, shape }, 48000)];
      expect(blocks.map(([{ length }]) => length)).toEqual([48000, 24000]);
      expect(findPitch(blocks[0][0].slice(0, 8192), 48000), shape).toBeCloseTo(
        440,
        1,
      );
      const peak = blocks[0][0].reduce((most, value) => Math.max(most, value));
      expect(peak, shape).toBeGreaterThan(0.45);
      expect(peak, shape).toBeLessThan(0.56);
      const mean = blocks[0][0].reduce((sum, value) => sum + value) / 48000;
      expect(Math.abs(mean), shape).toBeLessThan(0.002);
    }
  });

  it("plays on one side only", () => {
    const [[left, right]] = toneBlocks({ ...TONE, side: "right" }, 48000);
    expect(left.every((value) => value === 0)).toBe(true);
    expect(right.some((value) => value > 0.4)).toBe(true);
  });

  it("slides by octaves", () => {
    const slide = { from: 100, to: 1600, seconds: 4 };
    expect(pitchAt(slide, 0)).toBe(100);
    expect(pitchAt(slide, 1)).toBeCloseTo(200);
    expect(pitchAt(slide, 9)).toBe(1600);
  });
});
