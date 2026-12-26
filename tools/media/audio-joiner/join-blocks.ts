import type { Block, Sound } from "../_kit/blocks";
import { fitBlocks, silence } from "../_kit/sound-tools";
import { joinBlocks } from "../_kit/stretch";

/** What lies between two recordings, in seconds. */
export type Between =
  | { how: "cut" }
  | { how: "pause"; seconds: number }
  | { how: "blend"; seconds: number };

/** Recordings shorter than twice the blend are blended for less, so that one is over before the next blend begins. */
export const blendLength = (
  between: Between,
  durations: readonly number[],
): number =>
  between.how === "blend"
    ? Math.min(between.seconds, Math.min(...durations) / 2)
    : 0;

/** Works out how long the result is. */
export const joinedLength = (
  durations: readonly number[],
  between: Between,
): number => {
  const all = durations.reduce((sum, one) => sum + one, 0);
  const seams = Math.max(0, durations.length - 1);
  if (between.how === "pause") return all + seams * between.seconds;
  return all - seams * blendLength(between, durations);
};

/** Lays the end of one recording over the start of the next. Both together stay equally loud. */
const blend = (end: Block, start: Block): Block => {
  const [{ length }] = end;
  return end.map((samples, channel) =>
    samples.map((value, index) => {
      const angle = ((index + 0.5) / length) * (Math.PI / 2);
      return Math.max(
        -1,
        Math.min(
          1,
          value * Math.cos(angle) + start[channel][index] * Math.sin(angle),
        ),
      );
    }),
  );
};

/** Plays recordings one after another as one stream. */
export async function* chainSounds(
  open: readonly (() => Promise<Sound>)[],
  {
    channels,
    sampleRate,
    between,
    overlap,
  }: {
    channels: number;
    sampleRate: number;
    between: Between;
    /** Length of the blend in seconds. */
    overlap: number;
  },
): AsyncGenerator<Block> {
  const over = Math.round(overlap * sampleRate);
  let tail: Block | undefined;
  for (const [number, next] of open.entries()) {
    if (number && between.how === "pause")
      yield* silence(Math.round(between.seconds * sampleRate), channels);
    const isLast = number === open.length - 1;
    const keep = isLast ? 0 : over;
    /** Sound that is held back, because it may belong to the blend at the end. */
    let queue: Block[] = [];
    let queued = 0;
    /** The start of this recording, until there is enough of it for the blend. */
    let head: Block[] = [];
    let begun = 0;
    /** Holds a piece and hands on what is older than the blend. */
    const pass = function* (block: Block): Generator<Block> {
      queue.push(block);
      queued += block[0].length;
      while (queue.length && queued - queue[0][0].length >= keep) {
        const [first] = queue;
        queue = queue.slice(1);
        queued -= first[0].length;
        yield first;
      }
    };
    /** Blends the start with the end of the recording before. */
    const mixHead = (): Block => {
      const start = joinBlocks(head, channels);
      const end = tail!;
      tail = undefined;
      head = [];
      const [{ length }] = end;
      // Rounding can make a recording a few samples shorter than planned.
      const filled = joinBlocks(
        [start, ...silence(Math.max(0, length - start[0].length), channels)],
        channels,
      );
      return joinBlocks(
        [
          blend(
            end,
            filled.map((samples) => samples.subarray(0, length)),
          ),
          filled.map((samples) => samples.subarray(length)),
        ],
        channels,
      );
    };
    for await (const block of fitBlocks(await next(), channels, sampleRate)) {
      if (!block[0].length) continue;
      if (!tail) {
        yield* pass(block);
        continue;
      }
      head.push(block);
      begun += block[0].length;
      if (begun >= tail[0].length) yield* pass(mixHead());
    }
    if (tail) yield* pass(mixHead());
    const rest = joinBlocks(queue, channels);
    const early = Math.max(0, rest[0].length - keep);
    if (early) yield rest.map((samples) => samples.subarray(0, early));
    if (keep) tail = rest.map((samples) => samples.slice(early));
  }
}
