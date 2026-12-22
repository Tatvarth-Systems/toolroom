import { randomIndex } from "@/tools/developer/_kit/random";

/** The dice people own, by number of faces. */
export const DICE = [4, 6, 8, 10, 12, 20, 100] as const;
export const MOST_DICE = 20;
export const MOST_COINS = 100;

/** Rolls a number of dice with the same faces. */
export const rollDice = (count: number, faces: number): number[] =>
  Array.from({ length: count }, () => 1 + randomIndex(faces));

/** Flips coins; true is heads. */
export const flipCoins = (count: number): boolean[] =>
  Array.from({ length: count }, () => randomIndex(2) === 0);

/** Returns the chance, from 0 to 1, of an exact total with a number of equal dice. */
export const chanceOfTotal = (
  count: number,
  faces: number,
  total: number,
): number => {
  // Chance of each total so far, starting with no dice and a certain total of 0.
  let chances = [1];
  for (let die = 0; die < count; die++) {
    const next = Array<number>(chances.length + faces).fill(0);
    chances.forEach((chance, sum) => {
      for (let face = 1; face <= faces; face++)
        next[sum + face] += chance / faces;
    });
    chances = next;
  }
  return chances[total] ?? 0;
};

/** Where the pips sit on each face of an ordinary die, as cells of a 3 by 3 grid counted from the top left. */
export const PIPS: Readonly<Record<number, readonly number[]>> = {
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};
