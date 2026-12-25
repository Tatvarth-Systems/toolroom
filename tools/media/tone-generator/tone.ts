import type { Block } from "../_kit/blocks";

export type Shape = "sine" | "triangle" | "square" | "sawtooth";
export type Side = "both" | "left" | "right";

/** A tone, or a slide from one pitch to another. */
export type Tone = {
  shape: Shape;
  /** Pitch in hertz at the start and at the end. */
  from: number;
  to: number;
  seconds: number;
  /** From 0 to 1. */
  volume: number;
  side: Side;
};

/** Gives the pitch at a moment. Each octave takes the same time, as people hear it. */
export const pitchAt = (
  { from, to, seconds }: Pick<Tone, "from" | "to" | "seconds">,
  time: number,
): number => from * (to / from) ** Math.min(1, Math.max(0, time / seconds));

/** Rounds off a jump in a wave, because a sharp one would add tones that don't belong there (method: PolyBLEP). */
const soften = (place: number, step: number): number => {
  if (place < step) {
    const t = place / step;
    return t + t - t * t - 1;
  }
  if (place > 1 - step) {
    const t = (place - 1) / step;
    return t * t + t + t + 1;
  }
  return 0;
};

/** Gives a point of the wave. Place runs from 0 to 1 within one wave. */
const pointOf = (shape: Shape, place: number, step: number): number => {
  if (shape === "sine") return Math.sin(2 * Math.PI * place);
  if (shape === "triangle") return 1 - 4 * Math.abs(((place + 0.25) % 1) - 0.5);
  if (shape === "sawtooth")
    return 2 * ((place + 0.5) % 1) - 1 - soften((place + 0.5) % 1, step);
  return (
    (place < 0.5 ? 1 : -1) +
    soften(place, step) -
    soften((place + 0.5) % 1, step)
  );
};

/** Writes the samples of a tone, a second at a time. */
export function* toneBlocks(tone: Tone, sampleRate: number): Generator<Block> {
  const total = Math.round(tone.seconds * sampleRate);
  let place = 0;
  for (let start = 0; start < total; start += sampleRate) {
    const samples = new Float32Array(Math.min(sampleRate, total - start));
    for (let index = 0; index < samples.length; index += 1) {
      const step = pitchAt(tone, (start + index) / sampleRate) / sampleRate;
      samples[index] = tone.volume * pointOf(tone.shape, place, step);
      place = (place + step) % 1;
    }
    const silence = new Float32Array(samples.length);
    yield tone.side === "both"
      ? [samples]
      : tone.side === "left"
        ? [samples, silence]
        : [silence, samples];
  }
}
