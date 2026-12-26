import type { Range } from "../_kit/types";

/** How a video is divided: into pieces of a length in seconds, into equal pieces, or at chosen moments. */
export type SplitPlan =
  | { by: "length"; seconds: number }
  | { by: "count"; count: number }
  | { by: "marks"; marks: readonly number[] };

/** Most pieces that are made at once. */
export const MOST_PARTS = 200;

/** A rest shorter than this, in seconds, isn't worth a file of its own. */
const CRUMB = 0.1;

/** Lists the moments at which a video is cut, without its start and end. */
const wantedCuts = (duration: number, plan: SplitPlan): number[] => {
  if (plan.by === "marks")
    return [...new Set(plan.marks)]
      .filter((time) => time > CRUMB && time < duration - CRUMB)
      .sort((a, b) => a - b);
  const step =
    plan.by === "count" ? duration / plan.count : Math.max(1, plan.seconds);
  const cuts: number[] = [];
  for (let index = 1; index * step < duration - CRUMB; index += 1)
    cuts.push(index * step);
  return cuts;
};

/** Finds the moment nearest to a time. */
const nearest = (times: readonly number[], time: number): number =>
  times.reduce((best, candidate) =>
    Math.abs(candidate - time) < Math.abs(best - time) ? candidate : best,
  );

/** Finds cuts at the given key frames so that no piece is longer than wanted, as far as they allow that. */
const cutsBelow = (
  duration: number,
  seconds: number,
  keys: readonly number[],
): number[] => {
  const cuts: number[] = [];
  let from = 0;
  while (duration - from > seconds + CRUMB) {
    const later = keys.filter((key) => key > from + CRUMB);
    const next =
      later.findLast((key) => key <= from + seconds + 0.001) ?? later[0];
    if (next === undefined || next >= duration - CRUMB) break;
    cuts.push(next);
    from = next;
  }
  return cuts;
};

/** Works out the pieces. With key frames, cuts are moved to them, because only there a video can be cut without loss. */
export const planParts = (
  duration: number,
  plan: SplitPlan,
  keys?: readonly number[],
): Range[] => {
  const wanted = wantedCuts(duration, plan);
  const usable = keys?.filter((key) => key > CRUMB && key < duration - CRUMB);
  const cuts = !usable
    ? wanted
    : plan.by === "length"
      ? cutsBelow(duration, Math.max(1, plan.seconds), usable)
      : usable.length
        ? [...new Set(wanted.map((time) => nearest(usable, time)))]
        : [];
  return [0, ...cuts].map((start, index) => ({
    start,
    end: cuts[index] ?? duration,
  }));
};

/** Names a piece so that all of them sort in the right order. */
export const namePart = (stem: string, index: number, count: number): string =>
  `${stem}-${String(index + 1).padStart(String(count).length, "0")}`;
