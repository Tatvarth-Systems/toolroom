/** What a conversion needs to know about the substance and the solution. */
export type Solution = {
  /** Molar mass in g/mol; NaN when it isn't known, which leaves out the units that need it. */
  mass: number;
  /** Density of the solution in g/mL. */
  density: number;
  /** Equivalents in one mole, for normality. */
  equivalents: number;
};

const WATER = 18.015;

export type ConcentrationUnit = {
  value: string;
  label: string;
  name: string;
  /** Turns a figure in this unit into grams of substance per litre of solution. */
  toGrams: (value: number, solution: Solution) => number;
  /** Turns grams per litre into this unit. */
  fromGrams: (grams: number, solution: Solution) => number;
};

/** Builds a unit that is simply a multiple of g/L. */
const perLitre = (
  value: string,
  label: string,
  name: string,
  size: number,
): ConcentrationUnit => ({
  value,
  label,
  name,
  toGrams: (amount) => amount * size,
  fromGrams: (grams) => grams / size,
});

/** Builds a unit that compares weights, so it depends on the density. `parts` is how many make up the whole. */
const byWeight = (
  value: string,
  label: string,
  name: string,
  parts: number,
): ConcentrationUnit => ({
  value,
  label,
  name,
  toGrams: (amount, { density }) => (amount / parts) * density * 1000,
  fromGrams: (grams, { density }) => (grams / (density * 1000)) * parts,
});

/** Builds a unit that counts moles or equivalents per litre. */
const byMoles = (
  value: string,
  label: string,
  name: string,
  size: number,
  isNormal = false,
): ConcentrationUnit => ({
  value,
  label,
  name,
  toGrams: (amount, { mass, equivalents }) =>
    (amount * size * mass) / (isNormal ? equivalents : 1),
  fromGrams: (grams, { mass, equivalents }) =>
    ((grams / mass) * (isNormal ? equivalents : 1)) / size,
});

export const CONCENTRATION_UNITS: readonly ConcentrationUnit[] = [
  byMoles("M", "M", "Molarity (mol/L)", 1),
  byMoles("mM", "mM", "Millimolar (mmol/L)", 1e-3),
  byMoles("N", "N", "Normality (eq/L)", 1, true),
  byMoles("meq", "meq/L", "Milliequivalents per litre", 1e-3, true),
  perLitre("gL", "g/L", "Grams per litre", 1),
  perLitre("mgL", "mg/L", "Milligrams per litre", 1e-3),
  perLitre("ugL", "µg/L", "Micrograms per litre", 1e-6),
  perLitre("wv", "% w/v", "Percent, grams in 100 mL", 10),
  byWeight("ww", "% w/w", "Percent by weight", 100),
  byWeight("ppm", "ppm", "Parts per million, mg/kg", 1e6),
  byWeight("ppb", "ppb", "Parts per billion, µg/kg", 1e9),
  {
    value: "molal",
    label: "mol/kg",
    name: "Molality (per kg of water)",
    toGrams: (amount, { mass, density }) =>
      (amount * mass * density * 1000) / (1000 + amount * mass),
    fromGrams: (grams, { mass, density }) =>
      ((grams / mass) * 1000) / (density * 1000 - grams),
  },
  {
    value: "fraction",
    label: "x",
    name: "Mole fraction, in water",
    toGrams: (amount, { mass, density }) =>
      (amount * mass * density * 1000) / (amount * mass + (1 - amount) * WATER),
    fromGrams: (grams, { mass, density }) => {
      const solute = grams / mass;
      return solute / (solute + (density * 1000 - grams) / WATER);
    },
  },
];

/** Finds a unit by its id. */
export const concentrationUnit = (id: string): ConcentrationUnit =>
  CONCENTRATION_UNITS.find(({ value }) => value === id) ??
  CONCENTRATION_UNITS[0];

export type Converted = { unit: ConcentrationUnit; value: number };

/** Converts a figure into every unit. Undefined when it would mean more substance than solution. */
export const convertAll = (
  value: number,
  unit: string,
  solution: Solution,
): Converted[] | undefined => {
  const grams = concentrationUnit(unit).toGrams(value, solution);
  if (!(grams <= solution.density * 1000 * (1 + 1e-9))) return undefined;
  return CONCENTRATION_UNITS.map((entry) => ({
    unit: entry,
    value: entry.fromGrams(grams, solution),
  })).filter((entry) => Number.isFinite(entry.value));
};
