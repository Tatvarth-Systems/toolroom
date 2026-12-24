import { describe, expect, it } from "vitest";

import type { Block } from "./blocks";
import { createStretcher, joinBlocks } from "./stretch";

const RATE = 44100;

/** Makes a tone. */
const tone = (pitch: number, seconds: number) =>
  Float32Array.from({ length: Math.round(RATE * seconds) }, (_, index) =>
    Math.sin((2 * Math.PI * pitch * index) / RATE),
  );

/** Stretches sound that arrives in uneven pieces. */
const stretch = (block: Block, speed: number): Block => {
  const stretcher = createStretcher(RATE, block.length, speed);
  const made: Block[] = [];
  for (let at = 0; at < block[0].length; at += 5000)
    made.push(stretcher.push(block.map((one) => one.subarray(at, at + 5000))));
  made.push(stretcher.finish());
  return joinBlocks(made, block.length);
};

/** Counts how often a wave rises through zero, which gives its pitch. */
const pitchOf = (samples: Float32Array) => {
  let count = 0;
  for (let index = 1; index < samples.length; index += 1)
    if (samples[index - 1] < 0 && samples[index] >= 0) count += 1;
  return (count * RATE) / samples.length;
};

describe("createStretcher", () => {
  it.each([0.25, 0.5, 0.8, 1.25, 1.5, 2, 4])(
    "keeps pitch and loudness at speed %d",
    (speed) => {
      const [made] = stretch([tone(220, 4)], speed);
      expect(made.length).toBe(Math.round((4 * RATE) / speed));
      const middle = made.subarray(RATE / 10, made.length - RATE / 5);
      expect(pitchOf(middle)).toBeGreaterThan(214);
      expect(pitchOf(middle)).toBeLessThan(226);
      const power =
        middle.reduce((sum, value) => sum + value * value, 0) / middle.length;
      expect(power).toBeGreaterThan(0.45);
      expect(power).toBeLessThan(0.52);
    },
  );

  it("changes nothing at speed 1", () => {
    const source = tone(330, 1);
    const [made] = stretch([source], 1);
    expect(made.length).toBe(source.length);
    const worst = made.reduce(
      (most, value, index) => Math.max(most, Math.abs(value - source[index])),
      0,
    );
    expect(worst).toBeLessThan(1e-3);
  });

  it("keeps both sides of stereo apart and in step", () => {
    const [left, right] = stretch([tone(200, 2), tone(200, 2)], 1.5);
    expect(left).toEqual(right);
  });

  it("handles sound shorter than one piece", () => {
    expect(stretch([tone(440, 0.01)], 2)[0].length).toBe(221);
  });
});
