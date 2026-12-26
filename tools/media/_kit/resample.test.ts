import { describe, expect, it } from "vitest";

import { createResampler } from "./resample";

/** Makes a sine wave. */
const wave = (hertz: number, rate: number, seconds: number) =>
  Float32Array.from({ length: rate * seconds }, (_, index) =>
    Math.sin((2 * Math.PI * hertz * index) / rate),
  );

/** Changes the rate of a sound that arrives in uneven pieces. */
const convert = (
  sound: Float32Array,
  from: number,
  to: number,
  piece = 1000,
) => {
  const resampler = createResampler(from, to, 1);
  const parts: Float32Array[] = [];
  for (let at = 0; at < sound.length; at += piece)
    parts.push(resampler.push([sound.subarray(at, at + piece)])[0]);
  parts.push(resampler.finish()[0]);
  return Float32Array.from(parts.flatMap((part) => [...part]));
};

/** Loudest difference between two sounds, away from their ends. */
const difference = (one: Float32Array, two: Float32Array) => {
  let most = 0;
  for (let index = 200; index < one.length - 200; index += 1)
    most = Math.max(most, Math.abs(one[index] - two[index]));
  return most;
};

describe("createResampler", () => {
  it.each([
    [44100, 48000],
    [48000, 44100],
    [96000, 48000],
    [16000, 48000],
    [48000, 16000],
  ])("keeps a tone from %i to %i hertz", (from, to) => {
    const result = convert(wave(1000, from, 0.5), from, to);
    expect(result).toHaveLength(to * 0.5);
    expect(difference(result, wave(1000, to, 0.5))).toBeLessThan(0.001);
  });

  it("takes out tones that the new rate can't hold", () => {
    const result = convert(wave(12000, 48000, 0.5), 48000, 16000);
    expect(difference(result, new Float32Array(result.length))).toBeLessThan(
      0.001,
    );
  });

  it("gives the same whatever the size of the pieces", () => {
    const sound = wave(440, 44100, 0.2);
    expect(
      difference(
        convert(sound, 44100, 48000, 7),
        convert(sound, 44100, 48000, 5000),
      ),
    ).toBeLessThan(1e-6);
  });
});
