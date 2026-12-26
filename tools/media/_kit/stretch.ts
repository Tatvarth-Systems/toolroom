import { mix, type Block } from "./blocks";

/** Length of the pieces that sound is cut into, in seconds. Long enough for a deep voice, short enough for clear words. */
const PIECE = 0.06;

/** How far a piece may move to fit onto the one before, in seconds. */
const REACH = 0.012;

/** Only every fourth sample is compared at first, which is precise enough to find the area. */
const COARSE = 4;

/**
 * Makes sound faster or slower without changing its pitch. Short overlapping pieces are laid closer together
 * or further apart, and each moves a little so that its waves continue those of the piece before (WSOLA).
 */
export const createStretcher = (
  sampleRate: number,
  channels: number,
  /** 2 plays twice as fast. */
  speed: number,
) => {
  const hop = Math.round((sampleRate * PIECE) / 2);
  const reach = Math.round(sampleRate * REACH);
  const rise = Float32Array.from(
    { length: hop },
    (_, index) => 0.5 - 0.5 * Math.cos((Math.PI * (index + 0.5)) / hop),
  );
  /** Sound that is still needed. Its first sample is number `offset` of the whole. */
  let kept: Block = Array.from({ length: channels }, () => new Float32Array());
  let mono = new Float32Array();
  let offset = 0;
  let received = 0;
  /** Pieces written so far. */
  let count = 0;
  /** Where the sound would go on after the last piece. */
  let follow = 0;

  /** Compares the sound at a place with the sound that would have followed. */
  const likeness = (place: number, step: number): number => {
    const a = place - offset;
    const b = follow - offset;
    let same = 0;
    let power = 1e-9;
    for (let index = 0; index < hop; index += step) {
      const value = mono[a + index];
      same += value * mono[b + index];
      power += value * value;
    }
    return same / Math.sqrt(power);
  };

  /** Finds the best place for the next piece near the wanted one. */
  const search = (wanted: number): number => {
    let best = wanted;
    // Waves repeat, so many places fit equally well. The wanted one wins unless another is truly better.
    let most = likeness(wanted, COARSE) * 1.0001;
    /** Keeps a place if it fits better. */
    const test = (place: number, step: number) => {
      if (place < offset) return;
      const value = likeness(place, step);
      if (value > most) {
        most = value;
        best = place;
      }
    };
    for (let shift = -reach; shift <= reach; shift += COARSE)
      test(wanted + shift, COARSE);
    const near = best;
    most = likeness(near, 1) * 1.0001;
    for (let shift = -COARSE; shift <= COARSE; shift += 1)
      test(near + shift, 1);
    return best;
  };

  /** Writes all pieces for which there is enough sound. */
  const work = (): Block => {
    const made: Block[] = [];
    while (true) {
      const wanted = Math.round(count * hop * speed);
      // Both the search and the fading piece reach forward.
      const needed = Math.max(wanted + reach + COARSE, follow) + hop;
      if (needed > received) break;
      const place = count ? search(wanted) : 0;
      made.push(
        kept.map((samples) => {
          const piece = new Float32Array(hop);
          for (let index = 0; index < hop; index += 1)
            piece[index] =
              samples[follow - offset + index] * (1 - rise[index]) +
              samples[place - offset + index] * rise[index];
          return piece;
        }),
      );
      follow = place + hop;
      count += 1;
      const next = Math.round(count * hop * speed) - reach - COARSE;
      const drop = Math.min(next, follow) - offset;
      if (drop > 0) {
        // Sound that is skipped may not have arrived yet.
        const cut = Math.min(drop, kept[0].length);
        kept = kept.map((samples) => samples.slice(cut));
        mono = mono.slice(cut);
        offset += cut;
      }
    }
    return joinBlocks(made, channels);
  };

  /** Takes more sound in. */
  const take = (block: Block) => {
    kept = joinBlocks([kept, block], channels);
    mono = joinBlocks(
      [[mono], mix(block, 1)],
      1,
    )[0] as Float32Array<ArrayBuffer>;
    received += block[0].length;
  };

  return {
    /** Takes a piece of sound and gives what is ready. */
    push: (block: Block): Block => {
      take(block);
      return work();
    },
    /** Gives the rest, so that the length is exactly right. */
    finish: (): Block => {
      const total = Math.round(received / speed);
      const missing = total - count * hop;
      const silence = Math.ceil(missing * speed) + 2 * (hop + reach) + hop;
      take(
        Array.from(
          { length: channels },
          () => new Float32Array(Math.max(0, silence)),
        ),
      );
      return work().map((samples) => samples.slice(0, Math.max(0, missing)));
    },
  };
};

/** Joins pieces of sound into one. */
export const joinBlocks = (
  blocks: readonly Block[],
  channels: number,
): Block => {
  const length = blocks.reduce((sum, block) => sum + block[0].length, 0);
  return Array.from({ length: channels }, (_, channel) => {
    const all = new Float32Array(length);
    let at = 0;
    for (const block of blocks) {
      all.set(block[channel], at);
      at += block[channel].length;
    }
    return all;
  });
};
