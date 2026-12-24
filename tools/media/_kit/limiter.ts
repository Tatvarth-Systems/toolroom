import type { Block, Sound } from "./blocks";

/** How far the limiter looks ahead, in seconds, to turn down before a peak rather than at it. */
const AHEAD = 0.005;

/** How long it takes to come back up, in seconds. */
const RELEASE = 0.1;

/**
 * Makes sound louder or quieter and turns single peaks down softly, so that no sample passes the ceiling.
 * The gain is the average of what the next few milliseconds need, which is why it is always low enough in time.
 */
export const createLimiter = (
  sampleRate: number,
  channels: number,
  gain: number,
  ceiling: number,
) => {
  const ahead = Math.max(1, Math.round(sampleRate * AHEAD));
  const width = ahead + 1;
  const back = 1 - Math.exp(-1 / (sampleRate * RELEASE));
  const delay = Array.from({ length: channels }, () => new Float32Array(width));
  const smooth = new Float64Array(width).fill(1);
  /** Lowest gains of the last few samples, rising; the first one counts. */
  let lowest: { at: number; gain: number }[] = [];
  let sum = width;
  let current = 1;
  let position = 0;

  /** Takes one piece and gives what comes out, `ahead` samples late. */
  const work = (block: Block): Block => {
    const [{ length }] = block;
    const output = block.map(() => new Float32Array(length));
    for (let index = 0; index < length; index += 1) {
      const slot = position % width;
      let peak = 0;
      for (let channel = 0; channel < channels; channel += 1) {
        const value = block[channel][index] * gain;
        delay[channel][slot] = value;
        peak = Math.max(peak, Math.abs(value));
      }
      const needed = peak > ceiling ? ceiling / peak : 1;
      while (lowest.length && lowest.at(-1)!.gain >= needed) lowest.pop();
      lowest.push({ at: position, gain: needed });
      if (lowest[0].at <= position - width) lowest = lowest.slice(1);
      current = Math.min(lowest[0].gain, current + (1 - current) * back);
      sum += current - smooth[slot];
      smooth[slot] = current;
      const oldest = (position + 1) % width;
      for (let channel = 0; channel < channels; channel += 1)
        // The last step only catches rounding.
        output[channel][index] = Math.max(
          -ceiling,
          Math.min(ceiling, (delay[channel][oldest] * sum) / width),
        );
      position += 1;
    }
    return output;
  };

  let isFirst = ahead;
  return {
    push: (block: Block): Block => {
      const made = work(block);
      const cut = Math.min(isFirst, made[0].length);
      isFirst -= cut;
      return cut ? made.map((samples) => samples.subarray(cut)) : made;
    },
    finish: (): Block => {
      const made = work(delay.map(() => new Float32Array(ahead)));
      return made.map((samples) => samples.subarray(isFirst));
    },
  };
};

/** Changes how loud a recording is without letting it distort. */
export const limitSound = (
  sound: Sound,
  gain: number,
  ceiling: number,
): Sound => {
  /** Works through all pieces. */
  async function* limit(): AsyncGenerator<Block> {
    const limiter = createLimiter(
      sound.sampleRate,
      sound.channels,
      gain,
      ceiling,
    );
    for await (const block of sound.blocks) yield limiter.push(block);
    yield limiter.finish();
  }
  return { ...sound, blocks: limit() };
};
