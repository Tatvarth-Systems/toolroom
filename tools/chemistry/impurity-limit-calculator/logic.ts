/** Turns an intake in ng a day into a limit in ppm for a daily dose in mg. */
export const intakeToPpm = (nanograms: number, dose: number): number =>
  nanograms / dose;

/** Turns an exposure in mg a day into a limit in ppm for a daily amount in g. */
export const exposureToPpm = (milligrams: number, grams: number): number =>
  (1000 * milligrams) / grams;

export type Component = { grams: number; ppm: number };

/** Adds up what a day's dose holds of a solvent, from the amount and the content of each component. */
export const dailyExposure = (components: readonly Component[]) => {
  const grams = components.reduce((sum, part) => sum + part.grams, 0);
  const milligrams = components.reduce(
    (sum, part) => sum + (part.grams * part.ppm) / 1000,
    0,
  );
  return {
    grams,
    milligrams,
    ppm: grams ? exposureToPpm(milligrams, grams) : 0,
  };
};

/** Adds up nitrosamines as shares of their own limits, in percent; those below 10% may be left out, as EMA allows. */
export const totalShare = (
  shares: readonly number[],
): { all: number; counted: number } => ({
  all: shares.reduce((sum, share) => sum + share, 0),
  counted: shares
    .filter((share) => share >= 10)
    .reduce((sum, share) => sum + share, 0),
});
