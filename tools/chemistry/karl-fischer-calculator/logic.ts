/** Two electrons for each water molecule: 2 × 96,485.33212 C/mol ÷ 18.015 g/mol, in millicoulombs per µg. */
export const CHARGE_PER_MICROGRAM = (2 * 96485.33212) / 18.015 / 1000;

/** What the strength of the reagent is checked with, and the percent of water in it. */
export const WATER_STANDARDS = [
  { value: "water", label: "Pure water", percent: 100 },
  { value: "tartrate", label: "Sodium tartrate dihydrate", percent: 15.66 },
  { value: "liquid10", label: "Liquid standard, 10 mg/g", percent: 1 },
  { value: "liquid1", label: "Liquid standard, 1 mg/g", percent: 0.1 },
] as const;

/** Works out the titre of the reagent, in mg of water for each mL, from grams of a standard. */
export const reagentTitre = (
  grams: number,
  percent: number,
  millilitres: number,
): number => (grams * 1000 * percent) / 100 / millilitres;

/** Works out the water in mg/kg from a volumetric titration. */
export const waterByVolume = (
  millilitres: number,
  titre: number,
  grams: number,
): number => ((millilitres * titre) / grams) * 1000;

/** Works out the water in mg/kg from micrograms found by a coulometer. */
export const waterByCharge = (micrograms: number, grams: number): number =>
  micrograms / grams;

/** Turns a charge in millicoulombs into micrograms of water. */
export const chargeToWater = (millicoulombs: number): number =>
  millicoulombs / CHARGE_PER_MICROGRAM;
