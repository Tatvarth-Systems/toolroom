/** A piece of sound, one list of samples for each channel. Pieces follow each other without gaps. */
export type Block = Float32Array[];

/** Sound as a stream of pieces. */
export type Sound = {
  sampleRate: number;
  channels: number;
  /** Length in seconds. */
  duration: number;
  blocks: AsyncIterable<Block> | Iterable<Block>;
};

/** How much of each channel goes into the left, or right, side when surround sound becomes stereo. */
const SURROUND = Math.SQRT1_2;

/** Mixes a piece to another number of channels. */
export const mix = (block: Block, channels: number): Block => {
  const [first, second = first, center, bass, left, right] = block;
  if (block.length === channels) return block;
  if (channels === 1) {
    if (block.length === 1) return block;
    const [one, two] = mix(block, 2);
    return [one.map((value, index) => (value + two[index]) / 2)];
  }
  if (block.length < 3) return [first, second];
  // Center and back speakers go to both sides or their own; the bass speaker is left out, as usual.
  const hasBack = block.length >= 6 && bass;
  const scale = 1 / (1 + SURROUND + (hasBack ? SURROUND : 0));
  /** Mixes one side. */
  const side = (front: Float32Array, back?: Float32Array) =>
    front.map(
      (value, index) =>
        scale *
        (value +
          SURROUND * center[index] +
          (back ? SURROUND * back[index] : 0)),
    );
  return [
    side(first, hasBack ? left : undefined),
    side(second, hasBack ? right : undefined),
  ];
};

/** Changes how loud each moment is, by a function of the time in seconds. */
export async function* shapeLoudness(
  { blocks, sampleRate }: Sound,
  gainAt: (time: number) => number,
): AsyncGenerator<Block> {
  let position = 0;
  for await (const block of blocks) {
    const from = position;
    yield block.map((samples) =>
      samples.map(
        (value, index) => value * gainAt((from + index) / sampleRate),
      ),
    );
    position += block[0].length;
  }
}

/** Gives the loudness of a moment, from 0 to 1, for a sound that fades in and out. */
export const fadeGain = (
  time: number,
  duration: number,
  fadeIn: number,
  fadeOut: number,
): number => {
  const start = fadeIn > 0 ? Math.min(1, time / fadeIn) : 1;
  const end = fadeOut > 0 ? Math.min(1, (duration - time) / fadeOut) : 1;
  const share = Math.max(0, Math.min(start, end));
  // A curve sounds more even than a straight line.
  return Math.sin((share * Math.PI) / 2);
};
