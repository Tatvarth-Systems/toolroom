import type { Range } from "../_kit/types";

/** Length of one measured stretch in seconds. */
export const STEP = 0.01;

/** Leftovers and cuts shorter than this, in seconds, aren't worth a seam. */
const CRUMB = 0.02;

/** Finds the stretches that stay below a loudness for long enough. */
export const findPauses = (
  levels: Float32Array,
  duration: number,
  /** In decibels below the limit. */
  threshold: number,
  /** Shorter ones are left alone, in seconds. */
  shortest: number,
): Range[] => {
  const pauses: Range[] = [];
  let from: number | undefined;
  for (let index = 0; index <= levels.length; index += 1) {
    const isQuiet = index < levels.length && levels[index] < threshold;
    if (isQuiet) from ??= index;
    else if (from !== undefined) {
      const start = from * STEP;
      const end = Math.min(duration, index * STEP);
      if (end - start >= shortest - 1e-6) pauses.push({ start, end });
      from = undefined;
    }
  }
  return pauses;
};

/** Takes the middle out of each pause and lists what stays. */
export const keepBetween = (
  pauses: readonly Range[],
  duration: number,
  {
    leave,
    endsOnly,
  }: {
    /** How much of each pause stays, in seconds. */
    leave: number;
    /** Only the start and the end of the recording are shortened. */
    endsOnly: boolean;
  },
): Range[] => {
  const kept: Range[] = [];
  let from = 0;
  for (const { start, end } of pauses) {
    const isFirst = start <= 0;
    const isLast = end >= duration - STEP;
    if (endsOnly && !isFirst && !isLast) continue;
    // At the start and the end only the side next to the sound needs a rest.
    const cutFrom = isFirst ? 0 : start + leave / 2;
    const cutTo = isLast ? duration : end - leave / 2;
    if (cutTo - cutFrom < CRUMB) continue;
    if (cutFrom - from > CRUMB) kept.push({ start: from, end: cutFrom });
    from = cutTo;
  }
  if (duration - from > CRUMB) kept.push({ start: from, end: duration });
  return kept;
};

/** Suggests a limit between background noise and sound, in whole decibels. */
export const suggestThreshold = (
  levels: Float32Array,
  /** Which share of the recording is silent at least. Speech has far more pauses than an album has gaps. */
  silent = 0.1,
): number => {
  const sorted = levels.toSorted();
  /** Reads the level that a share of the recording stays below. */
  const at = (share: number) =>
    Math.max(-70, sorted[Math.floor((sorted.length - 1) * share)] ?? -70);
  const noise = at(silent);
  const loud = at(0.95);
  return Math.max(
    -60,
    Math.min(
      -20,
      // Without any silence both are the same, and then nothing may count as a pause.
      Math.floor(loud - 6),
      Math.round(noise + (loud - noise) * 0.35),
    ),
  );
};
