import { shapeLoudness, type Block, type Sound } from "../_kit/blocks";
import { readSound } from "../_kit/read-sound";
import { cutToLength } from "../_kit/sound-tools";
import { joinBlocks } from "../_kit/stretch";
import type { AudioSource, Range } from "../_kit/types";

/** Length of the pieces that are read from the end to the start, in seconds. */
const CHUNK = 20;

/** Read ahead of each piece and thrown away, because compressed sound needs a moment to become exact. */
const LEAD = 0.25;

/** Length of the soft edge at the seams, in seconds. */
const EDGE = 0.005;

/** Reads a part of a recording from its end to its start, piece by piece, so that long ones fit into memory. */
async function* readBackwards(
  source: AudioSource,
  { sampleRate, channels }: Sound,
  from: number,
  to: number,
): AsyncGenerator<Block> {
  const size = Math.round(CHUNK * sampleRate);
  const lead = Math.round(LEAD * sampleRate);
  for (let end = to; end > from; end -= size) {
    const start = Math.max(from, end - size);
    const early = Math.max(0, start - lead);
    const { blocks } = await readSound(source, {
      start: early / sampleRate,
      end: end / sampleRate,
    });
    const pieces: Block[] = [];
    for await (const block of cutToLength(blocks, end - early, channels))
      pieces.push(block);
    yield joinBlocks(pieces, channels).map((samples) =>
      samples.slice(start - early).reverse(),
    );
  }
}

/** Plays a part of a recording backwards, alone or in its place between the rest. */
export const reverseSound = async (
  source: AudioSource,
  range: Range,
  keepRest: boolean,
): Promise<Sound> => {
  const whole = await readSound(source);
  const { sampleRate, channels, duration } = whole;
  const total = Math.round(duration * sampleRate);
  const from = Math.max(0, Math.round(range.start * sampleRate));
  const to = Math.min(total, Math.round(range.end * sampleRate));
  /** Reads a part the usual way. */
  const forwards = async (start: number, end: number) =>
    cutToLength(
      (
        await readSound(source, {
          start: start / sampleRate,
          end: end / sampleRate,
        })
      ).blocks,
      end - start,
      channels,
    );
  /** Plays all parts in order. */
  async function* play(): AsyncGenerator<Block> {
    if (keepRest && from > 0) yield* await forwards(0, from);
    yield* readBackwards(source, whole, from, to);
    if (keepRest && to < total) yield* await forwards(to, total);
  }
  const made: Sound = {
    sampleRate,
    channels,
    duration: (keepRest ? total : to - from) / sampleRate,
    blocks: play(),
  };
  if (!keepRest) return made;
  // The sound jumps at both ends of the part, which would click.
  const seams = [from, to]
    .filter((seam) => seam > 0 && seam < total)
    .map((seam) => seam / sampleRate);
  return {
    ...made,
    blocks: shapeLoudness(made, (time) =>
      Math.min(1, ...seams.map((seam) => Math.abs(time - seam) / EDGE)),
    ),
  };
};
