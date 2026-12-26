import { describe, expect, it } from "vitest";

import type { Block, Sound } from "./blocks";
import { createLimiter } from "./limiter";
import { measureSound, toFactor } from "./loudness";

/** Makes a tone in pieces. */
const tone = (
  pitch: number,
  decibels: number,
  { seconds = 5, sampleRate = 48000, channels = 2 } = {},
): Sound => {
  const samples = Float32Array.from(
    { length: seconds * sampleRate },
    (_, index) =>
      toFactor(decibels) * Math.sin((2 * Math.PI * pitch * index) / sampleRate),
  );
  const blocks: Block[] = [];
  for (let at = 0; at < samples.length; at += 1000)
    blocks.push(
      Array.from({ length: channels }, () => samples.subarray(at, at + 1000)),
    );
  return { sampleRate, channels, duration: seconds, blocks };
};

describe("measureSound", () => {
  // EBU Tech 3341, test 1 and 2: a stereo tone of 1 kHz at -23 dB measures -23 LUFS.
  it.each([
    [-23, 48000],
    [-33, 48000],
    [-23, 44100],
    [-23, 16000],
  ])("reads a reference tone of %d dB at %d Hz", async (level, sampleRate) => {
    const { loudness, peak } = await measureSound(
      tone(1000, level, { sampleRate }),
    );
    expect(Math.abs(loudness - level)).toBeLessThan(0.1);
    expect(Math.abs(peak - level)).toBeLessThan(0.1);
  });

  it("isn't misled by long pauses", async () => {
    const sound = tone(1000, -23);
    const pause = Array.from({ length: 2 }, () => new Float32Array(48000 * 20));
    const { loudness } = await measureSound({
      ...sound,
      blocks: [...(sound.blocks as Block[]), pause],
    });
    expect(Math.abs(loudness + 23)).toBeLessThan(0.3);
  });

  it("reads silence and very short sounds", async () => {
    const silent = [[new Float32Array(48000)]];
    expect(
      await measureSound({
        sampleRate: 48000,
        channels: 1,
        duration: 1,
        blocks: silent,
      }),
    ).toEqual({ loudness: -Infinity, peak: -Infinity });
    const { loudness } = await measureSound(tone(1000, -20, { seconds: 0.25 }));
    expect(Math.abs(loudness + 20)).toBeLessThan(0.5);
  });
});

describe("createLimiter", () => {
  /** Sends sound through in uneven pieces. */
  const limit = (samples: Float32Array, gain: number) => {
    const limiter = createLimiter(48000, 1, gain, 0.8);
    const made: number[] = [];
    for (let at = 0; at < samples.length; at += 777)
      made.push(...limiter.push([samples.subarray(at, at + 777)])[0]);
    made.push(...limiter.finish()[0]);
    return Float32Array.from(made);
  };
  const wave = Float32Array.from({ length: 48000 }, (_, index) =>
    Math.sin((2 * Math.PI * 200 * index) / 48000),
  );

  it("never passes the ceiling and keeps the length", () => {
    const made = limit(wave, 4);
    expect(made).toHaveLength(48000);
    const peak = made.reduce((most, one) => Math.max(most, Math.abs(one)), 0);
    expect(peak).toBeLessThanOrEqual(0.8 + 1e-6);
    expect(peak).toBeGreaterThan(0.75);
  });

  it("changes nothing but the gain while there is room", () => {
    const made = limit(wave, 0.5);
    const worst = made.reduce(
      (most, one, index) => Math.max(most, Math.abs(one - wave[index] * 0.5)),
      0,
    );
    expect(worst).toBeLessThan(1e-6);
  });

  it("comes back up after a peak", () => {
    const samples = new Float32Array(48000).fill(0.1);
    samples[1000] = 1;
    const made = limit(samples, 4);
    expect(made[1000]).toBeLessThanOrEqual(0.8 + 1e-6);
    expect(made[40000]).toBeCloseTo(0.4, 3);
  });
});
