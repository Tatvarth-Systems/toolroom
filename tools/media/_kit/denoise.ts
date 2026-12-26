import type { Rnnoise } from "@shiguredo/rnnoise-wasm";

import { once } from "@/tools/image/_kit/once";

import { mix, type Block, type Sound } from "./blocks";
import { createResampler } from "./resample";

/** The noise remover is a file of its own, exactly as published. */
const ENGINE = "/media/noise-remover.js";

/** The only sample rate the network was trained for. */
const RATE = 48000;

/** Samples it takes at once: a hundredth of a second. */
const FRAME = 480;

/** Samples by which its output comes later than its input. */
const DELAY = 960;

/** Steps of 16-bit sound from silence to the limit. */
const STEPS = 32768;

/** Fetches the noise remover once. */
export const loadEngine = once(async () => {
  const { Rnnoise } = (await import(/* turbopackIgnore: true */ ENGINE)) as {
    Rnnoise: { load: () => Promise<Rnnoise> };
  };
  return Rnnoise.load();
});

/** Joins two pieces of sound. */
const join = (first: Float32Array, second: Float32Array): Float32Array => {
  const joined = new Float32Array(first.length + second.length);
  joined.set(first);
  joined.set(second, first.length);
  return joined;
};

/** Takes noise out of one channel at 48 kHz that comes in pieces, and lets a share of the original through. */
const createChannel = (engine: Rnnoise, amount: number) => {
  const state = engine.createDenoiseState();
  /** Sound that isn't cleaned yet, and sound whose clean version isn't there yet. */
  let waiting: Float32Array = new Float32Array(0);
  let original: Float32Array = new Float32Array(0);
  let late = DELAY;
  let received = 0;
  let given = 0;

  /** Cleans one frame. The network counts in steps of 16-bit sound. */
  const clean = (frame: Float32Array): Float32Array => {
    const samples = frame.map((value) => value * STEPS);
    state.processFrame(samples);
    return samples.map((value) => value / STEPS);
  };

  /** Cleans all whole frames at hand. */
  const work = (piece: Float32Array): Float32Array => {
    waiting = join(waiting, piece);
    original = join(original, piece);
    const count = Math.floor(waiting.length / FRAME);
    const cleaned = new Float32Array(count * FRAME);
    for (let index = 0; index < count; index += 1)
      cleaned.set(
        clean(waiting.subarray(index * FRAME, (index + 1) * FRAME)),
        index * FRAME,
      );
    waiting = waiting.slice(count * FRAME);
    const skip = Math.min(late, cleaned.length);
    late -= skip;
    const made = cleaned
      .subarray(skip)
      .map((value, index) => value * amount + original[index] * (1 - amount));
    original = original.slice(made.length);
    given += made.length;
    return made;
  };

  return {
    push: (piece: Float32Array): Float32Array => {
      received += piece.length;
      return work(piece);
    },
    /** Pushes the end out with silence. */
    finish: (): Float32Array => {
      const missing = received - given;
      const end = work(new Float32Array(DELAY + FRAME)).subarray(0, missing);
      state.destroy();
      return end;
    },
  };
};

/** Takes background noise out of a recording. Each side of a stereo recording is cleaned by itself. */
export const createDenoiser = (
  engine: Rnnoise,
  channels: number,
  /** From 0, nothing changes, to 1, everything that isn't a voice goes. */
  amount: number,
) => {
  const sides = Array.from({ length: channels }, () =>
    createChannel(engine, amount),
  );
  return {
    push: (block: Block): Block =>
      block.map((samples, index) => sides[index].push(samples)),
    finish: (): Block => sides.map((side) => side.finish()),
  };
};

/** Takes background noise out of a recording. */
export const denoiseSound = async (
  sound: Sound,
  amount: number,
): Promise<Sound> => {
  const engine = await loadEngine();
  const channels = Math.min(2, sound.channels);
  /** Works through all pieces, at the rate the network needs. */
  async function* denoise(): AsyncGenerator<Block> {
    const denoiser = createDenoiser(engine, channels, amount);
    const resampler =
      sound.sampleRate === RATE
        ? undefined
        : createResampler(sound.sampleRate, RATE, channels);
    for await (const block of sound.blocks) {
      const piece = mix(block, channels);
      yield denoiser.push(resampler?.push(piece) ?? piece);
    }
    if (resampler) yield denoiser.push(resampler.finish());
    yield denoiser.finish();
  }
  return { ...sound, sampleRate: RATE, channels, blocks: denoise() };
};
