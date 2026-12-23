import type { Pick } from "../_kit/assemble";

/** One page of the result: which file it comes from and its place there. */
export type Side = { source: number; page: number };

export type Weave = {
  sides: Side[];
  /** Pages that have no partner on the other side. */
  single: number;
};

/** Puts the sides of a stack that was scanned in two runs back in order. */
export const weaveSides = (
  fronts: readonly Side[],
  backs: readonly Side[],
  isReversed: boolean,
): Weave => {
  const ordered = isReversed ? [...backs].reverse() : backs;
  const sides: Side[] = [];
  for (let sheet = 0; sheet < Math.max(fronts.length, backs.length); sheet += 1)
    sides.push(
      ...[fronts[sheet], ordered[sheet]].filter((side) => side !== undefined),
    );
  return { sides, single: Math.abs(fronts.length - backs.length) };
};

/** Splits a file that holds all fronts and then all backs. An odd page counts as a front. */
export const halvesOfFile = (
  count: number,
): { fronts: Side[]; backs: Side[] } => {
  const all = Array.from({ length: count }, (_, page) => ({ source: 0, page }));
  const middle = Math.ceil(count / 2);
  return { fronts: all.slice(0, middle), backs: all.slice(middle) };
};

/** Gives the pages to put together, with the backs turned over when they were scanned upside down. */
export const picksOf = (
  sides: readonly Side[],
  isBack: (side: Side) => boolean,
  turnBacks: boolean,
): Pick[] =>
  sides.map((side) =>
    turnBacks && isBack(side) ? { ...side, turn: 180 } : { ...side },
  );
