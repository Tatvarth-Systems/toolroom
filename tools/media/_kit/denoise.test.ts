import type { Rnnoise } from "@shiguredo/rnnoise-wasm";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { createDenoiser } from "./denoise";

const RATE = 48000;
let engine: Rnnoise;

beforeAll(async () => {
  // The engine only starts where it finds a browser or a worker.
  vi.stubGlobal("WorkerGlobalScope", class {});
  const { Rnnoise: Engine } = await import("@shiguredo/rnnoise-wasm");
  engine = await Engine.load();
});

/** Something like a sung vowel whose pitch wanders, with short pauses. */
const voice = Float32Array.from({ length: RATE * 4 }, (_, index) => {
  const time = index / RATE;
  const angle = 2 * Math.PI * (140 * time - 6 * Math.cos(time * 5));
  const loud = Math.max(0, Math.sin(time * 9)) ** 0.5 * 0.05;
  let sum = 0;
  for (let part = 1; part < 25; part += 1)
    sum +=
      Math.sin(part * angle) /
      (1 + ((part * 140 - 600) / 250) ** 2 + part * 0.08);
  return sum * loud;
});
/** The same noise in each run. */
const noise = (() => {
  let seed = 1;
  return voice.map(() => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647 - 0.5) * 0.02;
  });
})();

/** Sends sound through in uneven pieces. */
const run = (input: Float32Array, amount: number): Float32Array => {
  const denoiser = createDenoiser(engine, 1, amount);
  const made: number[] = [];
  for (let at = 0; at < input.length; at += 1777)
    made.push(...denoiser.push([input.subarray(at, at + 1777)])[0]);
  made.push(...denoiser.finish()[0]);
  return Float32Array.from(made);
};

/** Adds up squares. */
const energy = (samples: Float32Array) =>
  samples.reduce((sum, value) => sum + value * value, 0);

describe("createDenoiser", () => {
  it("changes nothing at strength 0", () => {
    const made = run(voice, 0);
    expect(made).toHaveLength(voice.length);
    expect(energy(made.map((value, index) => value - voice[index]))).toBe(0);
  });

  it("takes noise out", () => {
    const made = run(noise, 1);
    expect(made).toHaveLength(noise.length);
    // Also at the very start, before anyone speaks.
    expect(energy(made)).toBeLessThan(energy(noise) / 100);
  });

  it("keeps a voice in its place", () => {
    const made = run(
      voice.map((value, index) => value + noise[index]),
      1,
    );
    /** How well the result fits the voice when it is moved. */
    const fit = (by: number) => {
      let sum = 0;
      for (let at = RATE; at < RATE * 3; at += 1)
        sum += voice[at] * made[at + by];
      return sum;
    };
    const shifts = Array.from({ length: 81 }, (_, index) => index - 40);
    const best = shifts.reduce((a, b) => (fit(b) > fit(a) ? b : a));
    expect(Math.abs(best)).toBeLessThan(6);
    expect(fit(best)).toBeGreaterThan(0);
  });
});
