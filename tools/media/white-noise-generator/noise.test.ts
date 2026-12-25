import { describe, expect, it } from "vitest";

import { measureSound } from "../_kit/listen";
import { makeLoop, noiseBlocks, type NoiseColor } from "./noise";

const RATE = 48000;

/** Makes a repeatable source of random numbers. */
const dice = () => {
  let seed = 11;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
};

/** Joins the first channel of all pieces. */
const make = (color: NoiseColor, seconds: number, cutoff?: number) =>
  Float32Array.from(
    [...noiseBlocks(color, seconds, RATE, cutoff, dice())].flatMap(([left]) => [
      ...left,
    ]),
  );

/** Measures how strong a sound is around a pitch, in dB, averaged over many short pieces. */
const strengthAt = (samples: Float32Array, hertz: number): number => {
  const size = 2400;
  let sum = 0;
  let pieces = 0;
  for (let start = 0; start + size <= samples.length; start += size) {
    let [real, imaginary] = [0, 0];
    for (let index = 0; index < size; index += 1) {
      const angle = (2 * Math.PI * hertz * index) / RATE;
      const value =
        samples[start + index] *
        (0.5 - 0.5 * Math.cos((2 * Math.PI * index) / size));
      real += value * Math.cos(angle);
      imaginary += value * Math.sin(angle);
    }
    sum += real * real + imaginary * imaginary;
    pieces += 1;
  }
  return 10 * Math.log10(sum / pieces);
};

describe("noise", () => {
  const slopes: Record<NoiseColor, number> = {
    white: 0,
    pink: -3,
    brown: -6,
    blue: 3,
    violet: 6,
  };

  it.each(Object.entries(slopes) as [NoiseColor, number][])(
    "%s noise changes by %i dB an octave and is as strong as the others",
    (color, slope) => {
      const samples = make(color, 20);
      const change = strengthAt(samples, 3200) - strengthAt(samples, 400);
      expect(Math.abs(change / 3 - slope)).toBeLessThan(0.7);
      const { rms, peak } = measureSound(samples);
      expect(Math.abs(rms + 20)).toBeLessThan(1);
      expect(peak).toBeLessThan(0);
    },
  );

  it("takes high tones away", () => {
    const [all, soft] = [make("white", 10), make("white", 10, 1000)];
    expect(strengthAt(soft, 200) - strengthAt(all, 200)).toBeCloseTo(0, 0);
    expect(strengthAt(soft, 4000) - strengthAt(all, 4000)).toBeLessThan(-20);
  });

  it("repeats without a seam", () => {
    const [left, right] = makeLoop("brown", 3, RATE, dice());
    expect(left).toHaveLength(3 * RATE);
    let largest = 0;
    for (let index = 1; index < left.length; index += 1)
      largest = Math.max(largest, Math.abs(left[index] - left[index - 1]));
    expect(Math.abs(left[0] - left[left.length - 1])).toBeLessThanOrEqual(
      largest,
    );
    expect(right).not.toEqual(left);
  });
});
