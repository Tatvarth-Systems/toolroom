import { mix, type Block, type Sound } from "./blocks";
import { createResampler } from "./resample";

/** Samples in a piece of equal size. */
export const PIECE = 4096;

/** Changes the channels and the rate of sound to what is needed. */
export async function* fitBlocks(
  sound: Sound,
  channels: number,
  sampleRate: number,
): AsyncGenerator<Block> {
  if (sound.sampleRate === sampleRate) {
    for await (const block of sound.blocks) yield mix(block, channels);
    return;
  }
  const resampler = createResampler(sound.sampleRate, sampleRate, channels);
  for await (const block of sound.blocks)
    yield resampler.push(mix(block, channels));
  yield resampler.finish();
}

/** Makes silence of a length in samples. */
export function* silence(total: number, channels: number): Generator<Block> {
  for (let left = total; left > 0; left -= PIECE)
    yield Array.from(
      { length: channels },
      () => new Float32Array(Math.min(PIECE, left)),
    );
}

/** Cuts sound to an exact number of samples, or fills it up with silence. Every piece but the last has the same size. */
export async function* cutToLength(
  blocks: AsyncIterable<Block> | Iterable<Block>,
  total: number,
  channels: number,
): AsyncGenerator<Block> {
  /** Starts an empty piece that is as long as what is still missing. */
  const start = (from: number): Block =>
    Array.from(
      { length: channels },
      () => new Float32Array(Math.min(PIECE, total - from)),
    );
  let done = 0;
  let filled = 0;
  if (total <= 0) return;
  let piece = start(0);
  for await (const block of blocks) {
    const [{ length }] = block;
    let read = 0;
    while (read < length) {
      const count = Math.min(length - read, piece[0].length - filled);
      piece.forEach((samples, channel) =>
        samples.set(block[channel].subarray(read, read + count), filled),
      );
      read += count;
      filled += count;
      if (filled < piece[0].length) continue;
      yield piece;
      done += filled;
      filled = 0;
      if (done >= total) return;
      piece = start(done);
    }
  }
  while (done < total) {
    yield piece;
    done += piece[0].length;
    if (done < total) piece = start(done);
  }
}
