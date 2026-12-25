const NAMES = [
  "C",
  "C♯",
  "D",
  "D♯",
  "E",
  "F",
  "F♯",
  "G",
  "G♯",
  "A",
  "A♯",
  "B",
] as const;

/** Lowest and highest pitch that can be found, in hertz: below the low B of a bass and above the last key of a piano. */
const LOWEST = 27;
const HIGHEST = 4500;

/** How unlike each other two stretches may be and still count as the same wave. */
const ALIKE = 0.15;

/** Gives the pitch of a key, counted as on a MIDI keyboard, where 69 is the A above middle C. */
export const noteToHertz = (note: number, a4 = 440): number =>
  a4 * 2 ** ((note - 69) / 12);

/** Gives the place of a pitch among the keys, with parts of a step. */
export const hertzToNote = (hertz: number, a4 = 440): number =>
  69 + 12 * Math.log2(hertz / a4);

/** Names a key, such as A4. */
export const nameNote = (note: number): string =>
  `${NAMES[((note % 12) + 12) % 12]}${Math.floor(note / 12) - 1}`;

/**
 * Finds the pitch of a sound. The sound is compared with itself, moved by more and more samples,
 * until both are alike: that distance is the length of one wave (method: YIN, de Cheveigné and Kawahara, 2002).
 */
export const findPitch = (
  samples: Float32Array,
  sampleRate: number,
): number | undefined => {
  const longest = Math.min(
    Math.ceil(sampleRate / LOWEST),
    Math.floor(samples.length / 2),
  );
  const shortest = Math.floor(sampleRate / HIGHEST);
  const width = Math.min(samples.length - longest - 1, 2 * longest);
  /** Adds up how different the sound is from itself, moved by some samples. */
  const compare = (lag: number): number => {
    let sum = 0;
    for (let index = 0; index < width; index += 1) {
      const gap = samples[index] - samples[index + lag];
      sum += gap * gap;
    }
    return sum;
  };
  /** Finds the exact place of a low point between samples. */
  const refine = (lag: number): number => {
    const [left, middle, right] = [
      compare(lag - 1),
      compare(lag),
      compare(lag + 1),
    ];
    const bend = left - 2 * middle + right;
    return bend > 0 ? lag + (left - right) / (2 * bend) : lag;
  };
  let sum = 0;
  let last = 1;
  let found = 0;
  for (let lag = 1; lag <= longest; lag += 1) {
    const gap = compare(lag);
    sum += gap;
    const unlike = sum > 0 ? (gap * lag) / sum : 1;
    if (found && unlike >= last) break;
    if (unlike < ALIKE && lag >= shortest) found = lag;
    else if (found) break;
    last = unlike;
  }
  if (!found) return undefined;
  let wave = refine(found);
  // Over several waves, the same error in samples counts less. That matters for high notes.
  for (let count = 2; wave * count < longest - 2 && count <= 16; count *= 2) {
    const place = Math.round(wave * count);
    const exact = refine(place) / count;
    if (Math.abs(exact / wave - 1) > 0.02) break;
    wave = exact;
  }
  return sampleRate / wave;
};
