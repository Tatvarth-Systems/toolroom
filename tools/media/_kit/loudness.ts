import { mix, type Block, type Sound } from "./blocks";

/** Room that is left above the highest peak, in decibels, because MP3 and the like can overshoot a little. */
export const CEILING = -1;

/** Loudness of a recording. Both are -Infinity for pure silence. */
export type Levels = {
  /** How loud people hear it as a whole, in LUFS, measured as ITU-R BS.1770 describes. */
  loudness: number;
  /** The highest sample, in decibels below the limit. */
  peak: number;
};

/** Turns an amplitude into decibels. */
export const toDecibels = (value: number): number => 20 * Math.log10(value);

/** Turns decibels into a factor. */
export const toFactor = (decibels: number): number => 10 ** (decibels / 20);

type Filter = { b: readonly number[]; a: readonly number[] };

/** The two filters that imitate how the head and the ear weigh pitches, for any sample rate. */
const makeFilters = (sampleRate: number): Filter[] => {
  const high = Math.tan((Math.PI * 1681.974450955533) / sampleRate);
  const highQ = 0.7071752369554196;
  const top = 10 ** (3.999843853973347 / 20);
  const middle = top ** 0.4996667741545416;
  const one = 1 + high / highQ + high * high;
  const low = Math.tan((Math.PI * 38.13547087602444) / sampleRate);
  const lowQ = 0.5003270373238773;
  const two = 1 + low / lowQ + low * low;
  return [
    {
      b: [
        (top + (middle * high) / highQ + high * high) / one,
        (2 * (high * high - top)) / one,
        (top - (middle * high) / highQ + high * high) / one,
      ],
      a: [
        (2 * (high * high - 1)) / one,
        (1 - high / highQ + high * high) / one,
      ],
    },
    {
      b: [1, -2, 1],
      a: [(2 * (low * low - 1)) / two, (1 - low / lowQ + low * low) / two],
    },
  ];
};

/** Turns the energy of a stretch into loudness. */
const energyToLoudness = (energy: number): number =>
  -0.691 + 10 * Math.log10(energy);

/** Averages the loud enough stretches, so that pauses don't make a recording look quieter than it is. */
const gate = (energies: readonly number[]): number => {
  /** Averages the energy of all stretches above a limit. */
  const average = (least: number): number => {
    const kept = energies.filter((energy) => energyToLoudness(energy) > least);
    return kept.reduce((sum, energy) => sum + energy, 0) / (kept.length || 1);
  };
  return energyToLoudness(average(energyToLoudness(average(-70)) - 10));
};

/** Measures sound that comes in pieces of one or two channels. */
export const createMeter = (sampleRate: number, channels: number) => {
  const filters = makeFilters(sampleRate);
  const memory = Array.from({ length: channels }, () =>
    filters.map(() => [0, 0]),
  );
  const step = Math.round(sampleRate / 10);
  /** Energy of each tenth of a second. */
  const steps: number[] = [];
  let sum = 0;
  let filled = 0;
  let peak = 0;
  return {
    push: (block: Block) => {
      const [{ length }] = block;
      for (let index = 0; index < length; index += 1) {
        for (let channel = 0; channel < channels; channel += 1) {
          let value = block[channel][index];
          peak = Math.max(peak, Math.abs(value));
          for (let stage = 0; stage < 2; stage += 1) {
            const { a, b } = filters[stage];
            const state = memory[channel][stage];
            const next = b[0] * value + state[0];
            state[0] = b[1] * value - a[0] * next + state[1];
            state[1] = b[2] * value - a[1] * next;
            value = next;
          }
          sum += value * value;
        }
        filled += 1;
        if (filled === step) {
          steps.push(sum / step);
          sum = 0;
          filled = 0;
        }
      }
    },
    finish: (): Levels => {
      // Stretches of 0.4 seconds, a new one every tenth. Shorter sounds count as one stretch.
      const whole = steps
        .slice(3)
        .map(
          (_, index) =>
            steps.slice(index, index + 4).reduce((all, one) => all + one, 0) /
            4,
        );
      const total = steps.length * step + filled;
      const short =
        (steps.reduce((all, one) => all + one * step, 0) + sum) / (total || 1);
      return {
        loudness: gate(whole.length ? whole : [short]),
        peak: toDecibels(peak),
      };
    },
  };
};

/** Measures a whole recording. */
export const measureSound = async (
  sound: Sound,
  onStep?: (seconds: number) => void,
): Promise<Levels> => {
  const channels = Math.min(2, sound.channels);
  const meter = createMeter(sound.sampleRate, channels);
  let position = 0;
  for await (const block of sound.blocks) {
    meter.push(mix(block, channels));
    position += block[0].length;
    onStep?.(position / sound.sampleRate);
  }
  return meter.finish();
};
