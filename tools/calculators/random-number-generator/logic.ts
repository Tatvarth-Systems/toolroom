import { numberLocale } from "@/lib/money";
import { randomIndex, shuffle } from "@/tools/developer/_kit/random";

export const MOST_NUMBERS = 1000;
/** The furthest from zero a range can reach; keeps every range within one 32-bit draw. */
export const FURTHEST = 1_000_000_000;

export type Draw = { from: number; to: number; count: number; unique: boolean };

/** Returns how many different whole numbers a range holds, both ends included. */
export const rangeSize = (from: number, to: number): number =>
  Math.abs(to - from) + 1;

/** Says why a draw can't be made, if it can't. */
export const drawProblem = ({
  from,
  to,
  count,
  unique,
}: Draw): string | undefined => {
  const size = rangeSize(from, to);
  return unique && count > size
    ? `There are only ${size.toLocaleString(numberLocale())} different numbers in this range. Draw fewer, or allow repeats.`
    : undefined;
};

/** Draws whole numbers from a range, both ends included, each equally likely. */
export const drawNumbers = (
  { from, to, count, unique }: Draw,
  pick: (max: number) => number = randomIndex,
): number[] => {
  const low = Math.min(from, to);
  const size = rangeSize(from, to);
  if (!unique) return Array.from({ length: count }, () => low + pick(size));
  // Small ranges are shuffled like a pack of cards. In large ones a repeat is rare, so it is drawn again.
  if (size <= count * 4)
    return shuffle(
      Array.from({ length: size }, (_, index) => low + index),
      pick,
    ).slice(0, count);
  const drawn = new Set<number>();
  while (drawn.size < count) drawn.add(low + pick(size));
  return [...drawn];
};

/** Returns the chance, from 0 to 1, that at least two numbers match when repeats are allowed. */
export const repeatChance = (size: number, count: number): number => {
  let none = 1;
  for (let drawn = 1; drawn < count; drawn++)
    none *= Math.max(0, 1 - drawn / size);
  return 1 - none;
};
