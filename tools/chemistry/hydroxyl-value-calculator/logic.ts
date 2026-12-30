/** Molar mass of KOH as the methods round it: IS 548 Part 1 clause 16 and ASTM D4274. */
export const KOH = 56.1;

/** Grams of isocyanate groups for one equivalent, in percent: 42.02 g/mol × 100. */
export const NCO = 4202;

/** One mole of water uses up two isocyanate groups. */
export const WATER_EQUIVALENT = 9;

/** Works out the hydroxyl value in mg KOH/g; the acid value makes up for acid that was titrated too. */
export const hydroxylValue = (
  blank: number,
  sample: number,
  normality: number,
  grams: number,
  acid = 0,
): number => ((blank - sample) * normality * KOH) / grams + acid;

/** Works out the grams that carry one mole of hydroxyl groups. */
export const equivalentWeight = (value: number): number => (KOH * 1000) / value;

/** Works out hydroxyl groups in percent by weight. */
export const hydroxylPercent = (value: number): number =>
  (value * 17.007) / KOH / 10;

/** Works out the parts of isocyanate for 100 parts of polyol, with any water on top of them. */
export const isocyanateParts = ({
  hydroxyl,
  acid = 0,
  water = 0,
  nco,
  index,
}: {
  hydroxyl: number;
  acid?: number;
  /** Parts of water for 100 parts of polyol. */
  water?: number;
  /** Isocyanate groups in percent. */
  nco: number;
  index: number;
}): { equivalents: number; weight: number; parts: number } => {
  const equivalents = (hydroxyl + acid) / (KOH * 10) + water / WATER_EQUIVALENT;
  const weight = NCO / nco;
  return { equivalents, weight, parts: (equivalents * weight * index) / 100 };
};
