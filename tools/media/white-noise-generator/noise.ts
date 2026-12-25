import type { Block } from "../_kit/blocks";

export type NoiseColor = "white" | "pink" | "brown" | "blue" | "violet";

/** Factors that make all colors about equally strong, measured over a minute at 48 kHz. */
const STRENGTH: Record<NoiseColor, number> = {
  white: 0.173,
  pink: 0.0567,
  brown: 0.268,
  blue: 0.0955,
  violet: 0.1225,
};

/** Highest pitch in hertz. From here on nothing is taken away. */
export const OPEN = 20000;

/** Makes an endless source of one color of noise. */
export const createNoise = (
  color: NoiseColor,
  random: () => number = Math.random,
): (() => number) => {
  const scale = STRENGTH[color];
  /** Any value from -1 to 1, all equally likely. */
  const white = () => random() * 2 - 1;
  const slow = [0, 0, 0, 0, 0, 0, 0];
  /** Falls by 3 dB an octave (filter by Paul Kellet). */
  const pink = () => {
    const next = white();
    slow[0] = 0.99886 * slow[0] + next * 0.0555179;
    slow[1] = 0.99332 * slow[1] + next * 0.0750759;
    slow[2] = 0.969 * slow[2] + next * 0.153852;
    slow[3] = 0.8665 * slow[3] + next * 0.3104856;
    slow[4] = 0.55 * slow[4] + next * 0.5329522;
    slow[5] = -0.7616 * slow[5] - next * 0.016898;
    const sum = slow.reduce((all, value) => all + value, next * 0.5362);
    slow[6] = next * 0.115926;
    return sum;
  };
  let last = 0;
  if (color === "white") return () => white() * scale;
  if (color === "pink") return () => pink() * scale;
  if (color === "brown")
    return () => {
      // The small loss keeps it from wandering off.
      last = last * 0.997 + white() * 0.05;
      return last * scale;
    };
  const source = color === "blue" ? pink : white;
  return () => {
    const next = source();
    const step = next - last;
    last = next;
    return step * scale;
  };
};

/** Makes a filter that takes away what is above a pitch, like a closed door does (formulas: Robert Bristow-Johnson). */
const createDamper = (
  cutoff: number,
  sampleRate: number,
): ((value: number) => number) => {
  if (cutoff >= OPEN) return (value) => value;
  const angle = (2 * Math.PI * cutoff) / sampleRate;
  const alpha = Math.sin(angle) / Math.SQRT2;
  const whole = 1 + alpha;
  const front = (1 - Math.cos(angle)) / 2 / whole;
  const back = [(-2 * Math.cos(angle)) / whole, (1 - alpha) / whole];
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  return (value) => {
    const next = front * (value + 2 * x1 + x2) - back[0] * y1 - back[1] * y2;
    [x2, x1, y2, y1] = [x1, value, y1, next];
    return next;
  };
};

/** Writes noise, a second at a time. Both sides get their own, which sounds wide instead of coming from the middle of the head. */
export function* noiseBlocks(
  color: NoiseColor,
  seconds: number,
  sampleRate: number,
  cutoff = OPEN,
  random?: () => number,
): Generator<Block> {
  const sides = [0, 1].map(() => ({
    next: createNoise(color, random),
    damp: createDamper(cutoff, sampleRate),
  }));
  const total = Math.round(seconds * sampleRate);
  for (let start = 0; start < total; start += sampleRate)
    yield sides.map(({ next, damp }) =>
      Float32Array.from({ length: Math.min(sampleRate, total - start) }, () =>
        damp(next()),
      ),
    );
}

/** Makes a piece that can be repeated without a seam: its end is blended into its start. */
export const makeLoop = (
  color: NoiseColor,
  seconds: number,
  sampleRate: number,
  random?: () => number,
): Block => {
  const seam = Math.round(sampleRate / 2);
  const length = Math.round(seconds * sampleRate);
  return [0, 1].map(() => {
    const next = createNoise(color, random);
    const all = Float32Array.from({ length: length + seam }, next);
    const loop = all.slice(0, length);
    for (let index = 0; index < seam; index += 1) {
      const angle = ((index / seam) * Math.PI) / 2;
      loop[index] =
        all[index] * Math.sin(angle) + all[length + index] * Math.cos(angle);
    }
    return loop;
  });
};
