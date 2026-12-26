import type { Range } from "../_kit/types";
import { STEP } from "../silence-remover/logic";

/** Longest ringtone that iPhones take, in seconds. */
export const IPHONE_LIMIT = 30;

/** Files for iPhones stay a little below the limit, because their sound is stored in whole blocks. */
export const IPHONE_SAFE = 29.9;

/** How far the start may move to reach a quiet spot, in seconds. */
const SNAP = 0.75;

/** Finds the stretch that is loudest on the whole, which in songs is usually the chorus, and starts it at a quiet spot. */
export const findLoudest = (
  /** Loudness of each step, in decibels. */
  levels: Float32Array,
  duration: number,
  /** Wanted length. */
  seconds: number,
): Range => {
  if (duration <= seconds) return { start: 0, end: duration };
  const energies = Array.from(levels, (level) => 10 ** (level / 10));
  const count = Math.round(seconds / STEP);
  const last = Math.max(0, energies.length - count);
  let sum = energies.slice(0, count).reduce((all, value) => all + value, 0);
  let most = sum;
  let best = 0;
  for (let start = 1; start <= last; start += 1) {
    sum += energies[start + count - 1] - energies[start - 1];
    // A tiny lead is only rounding, and then the earlier place is the better one.
    if (sum > most * 1.0001) {
      most = sum;
      best = start;
    }
  }
  const reach = Math.round(SNAP / STEP);
  let quiet = best;
  // From near to far, so that the closest of several quiet spots wins.
  for (let away = 1; away <= reach; away += 1)
    for (const step of [best - away, best + away])
      if (step >= 0 && step <= last && levels[step] < levels[quiet] - 3)
        quiet = step;
  const start = quiet * STEP;
  return { start, end: Math.min(duration, start + seconds) };
};
