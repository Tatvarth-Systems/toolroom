export const SLOWEST = 20;
export const FASTEST = 300;

/** How a beat sounds. */
export type Stress = "strong" | "normal" | "silent";

export type Plan = {
  tempo: number;
  /** One entry for each beat of a bar. */
  beats: readonly Stress[];
  /** Clicks for each beat. */
  parts: number;
  /** Raises the tempo by some beats a minute after some bars, up to a limit. */
  training?: { by: number; every: number; upTo: number };
};

/** One click: what it is and when it comes. */
export type Tick = {
  time: number;
  beat: number;
  part: number;
  stress: Stress;
  tempo: number;
};

/** Keeps a tempo within the limits. */
export const fitTempo = (tempo: number): number =>
  Math.round(Math.min(FASTEST, Math.max(SLOWEST, tempo)));

/** Gives the tempo of a bar, counted from 0. */
export const tempoOfBar = ({ tempo, training }: Plan, bar: number): number =>
  training && training.every > 0
    ? Math.max(
        tempo,
        Math.min(
          training.upTo,
          tempo + training.by * Math.floor(bar / training.every),
        ),
      )
    : tempo;

/** Hands out one click after another. The plan may change in between. */
export const createTicker = (start: number) => {
  let time = start;
  let bar = 0;
  let beat = 0;
  let part = 0;
  return {
    /** Tells when the next click comes. */
    next: () => time,
    /** Gives the next click and moves on. */
    take: (plan: Plan): Tick => {
      // The bar may have become shorter since the last click.
      if (beat >= plan.beats.length) [beat, part] = [0, 0];
      if (part >= plan.parts) part = 0;
      const tempo = tempoOfBar(plan, bar);
      const tick = { time, beat, part, stress: plan.beats[beat], tempo };
      time += 60 / tempo / plan.parts;
      part += 1;
      if (part >= plan.parts) {
        part = 0;
        beat += 1;
      }
      if (beat >= plan.beats.length) {
        beat = 0;
        bar += 1;
      }
      return tick;
    },
  };
};

/** Works out a tempo from the moments of taps, in seconds. A long pause starts anew. */
export const readTaps = (taps: readonly number[]): number | undefined => {
  let first = taps.length - 1;
  while (first > 0 && taps[first] - taps[first - 1] < 3) first -= 1;
  const row = taps.slice(first).slice(-9);
  if (row.length < 2) return undefined;
  return fitTempo((60 * (row.length - 1)) / (row[row.length - 1] - row[0]));
};

/** Upper ends of the ranges that the Italian words stand for. Books differ by some beats. */
const WORDS: readonly [number, string][] = [
  [40, "Grave"],
  [60, "Largo"],
  [66, "Larghetto"],
  [76, "Adagio"],
  [108, "Andante"],
  [120, "Moderato"],
  [156, "Allegro"],
  [176, "Vivace"],
  [200, "Presto"],
];

/** Names a tempo as sheet music does. */
export const nameTempo = (tempo: number): string =>
  WORDS.find(([end]) => tempo < end)?.[1] ?? "Prestissimo";
