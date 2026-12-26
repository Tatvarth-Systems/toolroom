import type { Block, Sound } from "./blocks";
import type { Range } from "./types";

/** Length of the soft edge of a gap, in seconds, which avoids clicks. */
const EDGE = 0.005;

/** Pitch and loudness of the beep. */
const PITCH = 1000;
const LOUDNESS = 0.2;

/** Tells how much of the original is left at a moment, from 0 to 1. */
export const openness = (time: number, ranges: readonly Range[]): number => {
  let least = 1;
  for (const { start, end } of ranges)
    least = Math.min(
      least,
      Math.max(0, Math.min(1, Math.max(start - time, time - end) / EDGE)),
    );
  return least;
};

/** Replaces marked parts of a sound with silence or a beep. */
export async function* coverSound(
  { blocks, sampleRate }: Sound,
  ranges: readonly Range[],
  beep: boolean,
): AsyncGenerator<Block> {
  let position = 0;
  for await (const block of blocks) {
    const from = position;
    position += block[0].length;
    const isTouched = ranges.some(
      ({ start, end }) =>
        start - EDGE < position / sampleRate && end + EDGE > from / sampleRate,
    );
    yield isTouched
      ? block.map((samples) =>
          samples.map((value, index) => {
            const time = (from + index) / sampleRate;
            const share = openness(time, ranges);
            const cover = beep
              ? (1 - share) * LOUDNESS * Math.sin(2 * Math.PI * PITCH * time)
              : 0;
            return value * share + cover;
          }),
        )
      : block;
  }
}
