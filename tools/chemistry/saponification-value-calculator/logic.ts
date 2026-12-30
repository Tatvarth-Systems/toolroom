/** Molar mass of KOH as the methods round it: IS 548 Part 1 clause 15.4 and ISO 3657. */
export const KOH = 56.1;

/** Molar masses for the soap recipe, in g/mol. */
const POTASH = 56.106;
const SODA = 39.997;

export const ALKALIS = [
  { value: "naoh", label: "Caustic soda, NaOH (bars)", purity: 98 },
  { value: "koh", label: "Caustic potash, KOH (liquid soap)", purity: 90 },
] as const;

export type AlkaliId = (typeof ALKALIS)[number]["value"];

/**
 * Saponification values in mg KOH/g. Codex CXS 210-1999 Table 2 for the named vegetable oils, CXS
 * 33-1981 for olive oil and the JECFA monograph of 2004 for castor oil. Read on 2026-12-30.
 */
export const OILS = [
  { value: "coconut", label: "Coconut oil", least: 248, most: 265 },
  { value: "palm", label: "Palm oil", least: 190, most: 209 },
  { value: "palm-kernel", label: "Palm kernel oil", least: 230, most: 254 },
  { value: "olive", label: "Olive oil", least: 184, most: 196 },
  { value: "castor", label: "Castor oil", least: 176, most: 185 },
  { value: "groundnut", label: "Groundnut oil", least: 187, most: 196 },
  { value: "mustard", label: "Mustard oil", least: 168, most: 184 },
  { value: "rice-bran", label: "Rice bran oil", least: 180, most: 199 },
  { value: "sesame", label: "Sesame oil", least: 186, most: 195 },
  { value: "soya", label: "Soya bean oil", least: 189, most: 195 },
  { value: "sunflower", label: "Sunflower oil", least: 188, most: 194 },
  { value: "cottonseed", label: "Cottonseed oil", least: 189, most: 198 },
  { value: "maize", label: "Maize (corn) oil", least: 187, most: 195 },
] as const;

/** Finds the middle of an oil's range, as a start until its own value is known. */
export const middleOf = ({
  least,
  most,
}: {
  least: number;
  most: number;
}): number => (least + most) / 2;

/** Works out the saponification value in mg KOH/g from the blank and the sample titration. */
export const saponificationValue = (
  blank: number,
  sample: number,
  normality: number,
  grams: number,
): number => ((blank - sample) * normality * KOH) / grams;

/** Works out the average molar mass of a fat that is all triglyceride, three moles of KOH to each. */
export const averageMass = (value: number): number => (3 * KOH * 1000) / value;

/** Works out the pure alkali, in g, that turns the oils fully into soap. */
export const alkaliFor = (
  oils: readonly { grams: number; value: number }[],
  alkali: AlkaliId,
): number =>
  (oils.reduce((sum, { grams, value }) => sum + (grams * value) / 1000, 0) *
    (alkali === "naoh" ? SODA : POTASH)) /
  POTASH;

/** Works out what to weigh: less for the oil that stays unsaponified, more for impure alkali. */
export const alkaliToWeigh = (
  pure: number,
  superfat: number,
  purity: number,
): number => (pure * (1 - superfat / 100)) / (purity / 100);

/** Works out the water, in g, that makes a lye of a given strength in percent by weight. */
export const waterForLye = (alkali: number, strength: number): number =>
  alkali * (100 / strength - 1);
