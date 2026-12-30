export type Bottle = {
  /** Millilitres of sample in the bottle. */
  sample: number;
  /** Dissolved oxygen in mg/L at the start and the end. */
  start: number;
  end: number;
};

/** A bottle counts when at least this much oxygen was used and left, in mg/L (Standard Methods 5210 B). */
export const LEAST_USED = 2;
export const LEAST_LEFT = 1;

/** Works out the oxygen that the seed used in each bottle, from a control with seed only. */
export const seedCorrection = (
  used: number,
  seedInControl: number,
  seedInBottle: number,
): number => (used / seedInControl) * seedInBottle;

/** Works out one bottle and says whether it may be used. */
export const readBottle = (
  { sample, start, end }: Bottle,
  volume: number,
  correction = 0,
) => {
  // Meters show two decimals, so 7.6 − 5.6 has to count as 2.
  const used = Number((start - end).toFixed(6));
  return {
    used,
    bod: ((used - correction) * volume) / sample,
    state:
      end < LEAST_LEFT
        ? ("empty" as const)
        : used < LEAST_USED
          ? ("little" as const)
          : ("fine" as const),
  };
};

/**
 * Reports a whole test: the mean of the bottles that count. When none does, it gives the bound that can
 * still be stated, or nothing when the bottles contradict each other.
 */
export const readBod = (
  bottles: readonly Bottle[],
  volume: number,
  correction = 0,
): { value: number; sign?: "<" | ">"; count: number } | undefined => {
  const read = bottles.map((bottle) => ({
    ...readBottle(bottle, volume, correction),
    sample: bottle.sample,
  }));
  const fine = read.filter(({ state }) => state === "fine");
  if (fine.length)
    return {
      value: fine.reduce((sum, { bod }) => sum + bod, 0) / fine.length,
      count: fine.length,
    };
  if (!read.length) return undefined;
  if (read.every(({ state }) => state === "little"))
    return {
      sign: "<",
      value:
        (LEAST_USED * volume) / Math.max(...read.map(({ sample }) => sample)),
      count: 0,
    };
  if (read.every(({ state }) => state === "empty"))
    return {
      sign: ">",
      value: Math.max(...read.map(({ bod }) => bod)),
      count: 0,
    };
  return undefined;
};

/** Works out COD in mg/L from the titres of a blank and a sample; 8 g of oxygen go with each mole of electrons. */
export const readCod = (
  blank: number,
  titre: number,
  strength: number,
  sample: number,
  dilution = 1,
): number => ((blank - titre) * strength * 8000 * dilution) / sample;

/** Finds how much sample leaves a usable reading, for a BOD that is expected. */
export const planSample = (
  expected: number,
  volume: number,
  start: number,
): { least: number; most: number; isClean: boolean } => {
  const least = (LEAST_USED * volume) / expected;
  return {
    least: Math.min(least, volume),
    most: Math.min(((start - LEAST_LEFT) * volume) / expected, volume),
    isClean: least > volume,
  };
};

/** Oxygen in g that takes one gram of potassium hydrogen phthalate to CO₂ and water: 7.5 O₂ for each molecule. */
export const PHTHALATE_COD = (7.5 * 31.998) / 204.222;
