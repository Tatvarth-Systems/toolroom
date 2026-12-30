/** Molar masses in g/mol, from IUPAC's weights. */
const CARBONATE = 100.086;
const CALCIUM = 40.078;
const MAGNESIUM = 24.305;

export const CALCIUM_FACTOR = CARBONATE / CALCIUM;
export const MAGNESIUM_FACTOR = CARBONATE / MAGNESIUM;

/** Units of hardness, each with its size in mg/L of calcium carbonate. */
export const HARDNESS_UNITS = [
  { value: "ppm", label: "mg/L as CaCO₃ (ppm)", size: 1 },
  { value: "mmol", label: "mmol/L", size: CARBONATE },
  { value: "dh", label: "German degrees, °dH", size: 17.848 },
  { value: "fh", label: "French degrees, °fH", size: 10 },
  { value: "e", label: "English degrees (Clark), °e", size: 14.254 },
  { value: "gpg", label: "Grains per US gallon, gpg", size: 17.118 },
] as const;

export type HardnessUnit = (typeof HARDNESS_UNITS)[number]["value"];

/** Classes of the US Geological Survey, each up to and including its limit in mg/L. */
export const CLASSES = [
  { name: "Soft", upTo: 60 },
  { name: "Moderately hard", upTo: 120 },
  { name: "Hard", upTo: 180 },
  { name: "Very hard", upTo: Infinity },
] as const;

/** Turns a hardness into mg/L of calcium carbonate. */
export const toCarbonate = (value: number, unit: HardnessUnit): number =>
  value * HARDNESS_UNITS.find((one) => one.value === unit)!.size;

/** Names the class of a hardness given in mg/L of calcium carbonate. */
export const classOf = (hardness: number): string =>
  CLASSES.find(({ upTo }) => hardness <= upTo)!.name;

/** Works out hardness in mg/L of calcium carbonate from an EDTA titration, which binds one to one. */
export const byTitration = (
  millilitres: number,
  molar: number,
  sample: number,
): number => (millilitres * molar * CARBONATE * 1000) / sample;

/** Splits hardness into the part that boiling can remove and the rest, by the alkalinity. */
export const splitHardness = (
  hardness: number,
  alkalinity: number,
): { carbonate: number; other: number } => ({
  carbonate: Math.min(hardness, alkalinity),
  other: Math.max(0, hardness - alkalinity),
});
