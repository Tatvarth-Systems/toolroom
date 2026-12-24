/** Half the length of the filter, in samples of the lower rate. Longer is cleaner and slower. */
const REACH = 24;
/** Filters worked out ahead between two samples. */
const PHASES = 256;

/** Kaiser window with a stopband of about 80 decibels. */
const kaiser = (at: number): number => {
  if (Math.abs(at) >= 1) return 0;
  return bessel(8 * Math.sqrt(1 - at * at)) / bessel(8);
};

/** Modified Bessel function of order zero, which the Kaiser window needs. */
const bessel = (value: number): number => {
  let sum = 1;
  let term = 1;
  for (let step = 1; step < 40; step += 1) {
    term *= (value / (2 * step)) ** 2;
    sum += term;
    if (term < sum * 1e-12) break;
  }
  return sum;
};

/** Works out the filter that keeps everything both rates can hold and takes out the rest. */
const makeFilters = (from: number, to: number) => {
  // A little below the limit, because no filter ends at once.
  const cutoff = Math.min(1, to / from) * 0.95;
  const half = Math.ceil(REACH / Math.min(1, to / from));
  const filters = new Float32Array((PHASES + 1) * half * 2);
  for (let phase = 0; phase <= PHASES; phase += 1) {
    const row = phase * half * 2;
    let sum = 0;
    for (let tap = 0; tap < half * 2; tap += 1) {
      const distance = tap - half + 1 - phase / PHASES;
      const angle = Math.PI * distance * cutoff;
      const wave = angle === 0 ? 1 : Math.sin(angle) / angle;
      const value = wave * kaiser(distance / half);
      filters[row + tap] = value;
      sum += value;
    }
    for (let tap = 0; tap < half * 2; tap += 1) filters[row + tap] /= sum;
  }
  return { filters, half };
};

/**
 * Changes the sample rate of sound that comes in pieces. The engine only draws straight lines
 * between samples, which adds audible noise to music, so this filters properly.
 */
export const createResampler = (from: number, to: number, channels: number) => {
  const { filters, half } = makeFilters(from, to);
  const width = half * 2;
  const step = from / to;
  // Silence in front, so that the first sample has neighbors on both sides.
  let kept = Array.from({ length: channels }, () => new Float32Array(half - 1));
  let received = 0;
  let made = 0;
  /** Place of the first kept sample, counted from the start of the sound. */
  let origin = -(half - 1);

  /** Makes as many samples as the sound at hand allows. */
  const make = (limit: number): Float32Array[] => {
    const length = kept[0].length;
    const last = origin + length - half - 1;
    const count = Math.max(
      0,
      Math.min(limit, Math.floor(last / step) + 1) - made,
    );
    const output = kept.map(() => new Float32Array(count));
    for (let index = 0; index < count; index += 1) {
      const place = (made + index) * step;
      const base = Math.floor(place);
      const phase = (place - base) * PHASES;
      const row = Math.floor(phase);
      const share = phase - row;
      const first = base - half + 1 - origin;
      const near = row * width;
      const far = near + width;
      for (let channel = 0; channel < channels; channel += 1) {
        const source = kept[channel];
        let sum = 0;
        for (let tap = 0; tap < width; tap += 1)
          sum +=
            source[first + tap] *
            (filters[near + tap] +
              (filters[far + tap] - filters[near + tap]) * share);
        output[channel][index] = sum;
      }
    }
    made += count;
    // Drops what no later sample needs.
    const spare = Math.max(
      0,
      Math.min(length, Math.floor(made * step) - half + 1 - origin),
    );
    kept = kept.map((samples) => samples.slice(spare));
    origin += spare;
    return output;
  };

  /** Adds sound behind what is kept. */
  const add = (block: readonly Float32Array[]) => {
    kept = kept.map((samples, channel) => {
      const joined = new Float32Array(samples.length + block[channel].length);
      joined.set(samples);
      joined.set(block[channel], samples.length);
      return joined;
    });
  };

  return {
    /** Takes a piece of sound and gives what is ready. */
    push: (block: readonly Float32Array[]): Float32Array[] => {
      received += block[0].length;
      add(block);
      return make(Infinity);
    },
    /** Gives the end, after the last piece. */
    finish: (): Float32Array[] => {
      add(kept.map(() => new Float32Array(width + 1)));
      return make(Math.round(received / step));
    },
  };
};
