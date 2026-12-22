import { clockOf } from "../_kit/countdown";

export type Stopwatch = {
  /** When the current run began; undefined while stopped. */
  since?: number;
  /** Milliseconds from earlier runs. */
  before: number;
  /** Total time at the end of each lap. */
  laps: number[];
};

export const RESET: Stopwatch = { before: 0, laps: [] };

/** Finds the total time so far. */
export const elapsed = ({ since, before }: Stopwatch, now: number): number =>
  before + (since === undefined ? 0 : Math.max(0, now - since));

/** Starts a stopped watch, or stops a running one. */
export const toggle = (watch: Stopwatch, now: number): Stopwatch =>
  watch.since === undefined
    ? { ...watch, since: now }
    : { before: elapsed(watch, now), laps: watch.laps };

/** Ends a lap at this moment. */
export const lap = (watch: Stopwatch, now: number): Stopwatch => ({
  ...watch,
  laps: [...watch.laps, elapsed(watch, now)],
});

export type LapRow = {
  number: number;
  time: number;
  total: number;
  mark?: "fastest" | "slowest";
};

/** Lists laps with their own times, marking the fastest and slowest once there are three. */
export const lapRows = (laps: readonly number[]): LapRow[] => {
  const times = laps.map((total, index) => total - (laps[index - 1] ?? 0));
  const fastest = times.indexOf(Math.min(...times));
  const slowest = times.indexOf(Math.max(...times));
  return times.map((time, index) => ({
    number: index + 1,
    time,
    total: laps[index],
    mark:
      laps.length < 3 || fastest === slowest
        ? undefined
        : index === fastest
          ? "fastest"
          : index === slowest
            ? "slowest"
            : undefined,
  }));
};

/** Writes a time to the hundredth of a second, e.g. "1:23.45". */
export const preciseText = (ms: number): string =>
  `${clockOf(ms)}.${String(Math.floor((ms % 1000) / 10)).padStart(2, "0")}`;
