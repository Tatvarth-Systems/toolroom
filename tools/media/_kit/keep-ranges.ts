import type { Block, Sound } from "./blocks";
import type { Range } from "./types";

/** Length of the soft edge at each seam, in seconds, which avoids clicks. */
const EDGE = 0.005;

/** Keeps only some parts of a recording, in one pass, however many there are. */
export const keepRanges = (sound: Sound, ranges: readonly Range[]): Sound => {
  const { sampleRate } = sound;
  const edge = EDGE * sampleRate;
  const total = Math.round(sound.duration * sampleRate);
  const parts = ranges.map(({ start, end }) => ({
    from: Math.round(start * sampleRate),
    to: Math.min(total, Math.round(end * sampleRate)),
  }));
  /** Hands on what lies inside of a part. */
  async function* keep(): AsyncGenerator<Block> {
    let position = 0;
    let current = 0;
    for await (const block of sound.blocks) {
      const [{ length }] = block;
      const last = position + length;
      while (current < parts.length && parts[current].from < last) {
        const { from, to } = parts[current];
        const start = Math.max(from, position);
        const end = Math.min(to, last);
        const offset = position;
        if (end > start)
          yield block.map((samples) =>
            samples.slice(start - offset, end - offset).map((value, index) => {
              const at = start + index;
              // The start and the end of the recording itself have no seam.
              const rise = from > 0 ? (at - from + 0.5) / edge : 1;
              const fall = to < total ? (to - at - 0.5) / edge : 1;
              return value * Math.min(1, rise, fall);
            }),
          );
        if (to > last) break;
        current += 1;
      }
      position = last;
      if (current >= parts.length) break;
    }
  }
  const length = parts.reduce((sum, { from, to }) => sum + to - from, 0);
  return { ...sound, duration: length / sampleRate, blocks: keep() };
};
