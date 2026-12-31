/** One ionization step at 25 °C and zero ionic strength. */
type Step = {
  pk: number;
  /** Enthalpy in kJ/mol. */
  heat: number;
  /** Change of heat capacity in J/(K·mol). */
  capacity: number;
};

/** Something to weigh or measure. */
export type Ingredient = {
  name: string;
  formula: string;
  /** Moles of strong base (positive) or strong acid (negative) that one mole brings along. */
  alkali: number;
  /** Moles of buffer substance in one mole; 0 for plain acid or alkali. */
  buffer: 0 | 1;
  /** For solutions: strength in mol/L, so that the page gives a volume. */
  molarity?: number;
};

export type Recipe = {
  value: string;
  label: string;
  /** The more acidic ingredient first. */
  parts: readonly [Ingredient, Ingredient];
};

export type BufferSystem = {
  value: string;
  label: string;
  /** Charge of the form with all its hydrogen ions on. */
  charge: number;
  steps: readonly Step[];
  /** The pH range in which it works, about one unit around each pK. */
  range: readonly [number, number];
  recipes: readonly Recipe[];
  note?: string;
};

const HCL: Ingredient = {
  name: "Hydrochloric acid",
  formula: "HCl",
  alkali: -1,
  buffer: 0,
  molarity: 1,
};
const NAOH: Ingredient = {
  name: "Sodium hydroxide solution",
  formula: "NaOH",
  alkali: 1,
  buffer: 0,
  molarity: 1,
};

/** Names a buffer substance that is weighed as a solid. */
const solid = (name: string, formula: string, alkali: number): Ingredient => ({
  name,
  formula,
  alkali,
  buffer: 1,
});

/** Builds the usual recipe for zwitterionic buffers: the free acid, brought to pH with alkali. */
const withNaoh = (part: Ingredient): Recipe => ({
  value: "naoh",
  label: `${part.name} and NaOH`,
  parts: [part, NAOH],
});

/**
 * pK, enthalpy and heat capacity from R. N. Goldberg, N. Kishore and R. M. Lennen, "Thermodynamic
 * Quantities for the Ionization Reactions of Buffers", J. Phys. Chem. Ref. Data 31, 231 (2002),
 * https://srd.nist.gov/jpcrdreprint/1.1416902.pdf, read on 2026-12-30.
 */
export const BUFFERS: readonly BufferSystem[] = [
  {
    value: "phosphate",
    label: "Phosphate",
    charge: 0,
    steps: [
      { pk: 2.148, heat: -8, capacity: -141 },
      { pk: 7.198, heat: 3.6, capacity: -230 },
      { pk: 12.35, heat: 16, capacity: -242 },
    ],
    range: [5.8, 8],
    recipes: [
      {
        value: "potassium",
        label: "KH₂PO₄ and K₂HPO₄",
        parts: [
          solid("Potassium dihydrogen phosphate", "KH2PO4", 1),
          solid("Dipotassium hydrogen phosphate", "K2HPO4", 2),
        ],
      },
      {
        value: "sodium",
        label: "NaH₂PO₄ and Na₂HPO₄, dry salts",
        parts: [
          solid("Sodium dihydrogen phosphate", "NaH2PO4", 1),
          solid("Disodium hydrogen phosphate", "Na2HPO4", 2),
        ],
      },
      {
        value: "hydrates",
        label: "NaH₂PO₄·2H₂O and Na₂HPO₄·12H₂O",
        parts: [
          solid("Sodium dihydrogen phosphate dihydrate", "NaH2PO4·2H2O", 1),
          solid(
            "Disodium hydrogen phosphate dodecahydrate",
            "Na2HPO4·12H2O",
            2,
          ),
        ],
      },
      withNaoh(solid("Potassium dihydrogen phosphate", "KH2PO4", 1)),
    ],
  },
  {
    value: "acetate",
    label: "Acetate",
    charge: 0,
    steps: [{ pk: 4.756, heat: -0.41, capacity: -142 }],
    range: [3.7, 5.8],
    recipes: [
      {
        value: "trihydrate",
        label: "Acetic acid and sodium acetate trihydrate",
        parts: [
          solid("Acetic acid, glacial", "CH3COOH", 0),
          solid("Sodium acetate trihydrate", "CH3COONa·3H2O", 1),
        ],
      },
      {
        value: "dry",
        label: "Acetic acid and sodium acetate, dry",
        parts: [
          solid("Acetic acid, glacial", "CH3COOH", 0),
          solid("Sodium acetate", "CH3COONa", 1),
        ],
      },
      withNaoh(solid("Acetic acid, glacial", "CH3COOH", 0)),
    ],
  },
  {
    value: "citrate",
    label: "Citrate",
    charge: 0,
    steps: [
      { pk: 3.128, heat: 4.07, capacity: -131 },
      { pk: 4.761, heat: 2.23, capacity: -178 },
      { pk: 6.396, heat: -3.38, capacity: -254 },
    ],
    range: [3, 6.2],
    recipes: [
      {
        value: "salt",
        label: "Citric acid and trisodium citrate",
        parts: [
          solid("Citric acid monohydrate", "C6H8O7·H2O", 0),
          solid("Trisodium citrate dihydrate", "Na3C6H5O7·2H2O", 3),
        ],
      },
      withNaoh(solid("Citric acid monohydrate", "C6H8O7·H2O", 0)),
    ],
  },
  {
    value: "tris",
    label: "Tris",
    charge: 1,
    steps: [{ pk: 8.072, heat: 47.45, capacity: -59 }],
    range: [7, 9],
    recipes: [
      {
        value: "hcl",
        label: "Tris base and HCl",
        parts: [HCL, solid("Tris base", "C4H11NO3", 0)],
      },
      {
        value: "salts",
        label: "Tris hydrochloride and Tris base",
        parts: [
          solid("Tris hydrochloride", "C4H11NO3·HCl", -1),
          solid("Tris base", "C4H11NO3", 0),
        ],
      },
    ],
    note: "Tris changes with temperature more than most buffers, by almost 0.03 pH per °C.",
  },
  {
    value: "ammonia",
    label: "Ammonia, ammonium chloride",
    charge: 1,
    steps: [{ pk: 9.245, heat: 51.95, capacity: 8 }],
    range: [8.3, 10.3],
    recipes: [
      {
        value: "salt",
        label: "Ammonium chloride and ammonia solution",
        parts: [
          solid("Ammonium chloride", "NH4Cl", -1),
          {
            name: "Ammonia solution, 28%",
            formula: "NH3",
            alkali: 0,
            buffer: 1,
            molarity: 14.8,
          },
        ],
      },
    ],
    note: "Used at pH 10 for hardness by EDTA. Ammonia escapes, so keep the bottle closed and work in a fume hood.",
  },
  {
    value: "borate",
    label: "Borate",
    charge: 0,
    steps: [{ pk: 9.237, heat: 13.8, capacity: -240 }],
    range: [8.3, 10.2],
    recipes: [withNaoh(solid("Boric acid", "H3BO3", 0))],
    note: "Above about 0.05 M, boric acid forms larger ions and the pH drifts from the calculated one.",
  },
  {
    value: "carbonate",
    label: "Carbonate",
    charge: 0,
    steps: [
      { pk: 6.351, heat: 9.15, capacity: -371 },
      { pk: 10.329, heat: 14.7, capacity: -249 },
    ],
    range: [9.2, 10.8],
    recipes: [
      {
        value: "salts",
        label: "Sodium bicarbonate and sodium carbonate",
        parts: [
          solid("Sodium bicarbonate", "NaHCO3", 1),
          solid("Sodium carbonate", "Na2CO3", 2),
        ],
      },
    ],
    note: "It takes up carbon dioxide from the air. Make it fresh and keep it closed.",
  },
  {
    value: "phthalate",
    label: "Phthalate",
    charge: 0,
    steps: [
      { pk: 2.95, heat: -2.7, capacity: -91 },
      { pk: 5.408, heat: -2.17, capacity: -295 },
    ],
    range: [4.1, 6],
    recipes: [withNaoh(solid("Potassium hydrogen phthalate", "KHC8H4O4", 1))],
  },
  {
    value: "glycine",
    label: "Glycine",
    charge: 1,
    steps: [
      { pk: 2.351, heat: 4, capacity: -139 },
      { pk: 9.78, heat: 44.2, capacity: -57 },
    ],
    range: [8.8, 10.8],
    recipes: [withNaoh(solid("Glycine", "NH2CH2COOH", 0))],
  },
  {
    value: "hepes",
    label: "HEPES",
    charge: 0,
    steps: [{ pk: 7.564, heat: 20.4, capacity: 47 }],
    range: [6.8, 8.3],
    recipes: [withNaoh(solid("HEPES", "C8H18N2O4S", 0))],
  },
  {
    value: "mops",
    label: "MOPS",
    charge: 0,
    steps: [{ pk: 7.184, heat: 21.1, capacity: 25 }],
    range: [6.3, 8],
    recipes: [withNaoh(solid("MOPS", "C7H15NO4S", 0))],
  },
  {
    value: "mes",
    label: "MES",
    charge: 0,
    steps: [{ pk: 6.27, heat: 14.8, capacity: 5 }],
    range: [5.4, 7],
    recipes: [withNaoh(solid("MES", "C6H13NO4S", 0))],
  },
];

const GAS = 8.314462618e-3;
const ROOM = 298.15;

/** Works out a pK at another temperature from its enthalpy and heat capacity. */
export const pkAt = ({ pk, heat, capacity }: Step, celsius: number): number => {
  const kelvin = celsius + 273.15;
  const cp = capacity / 1000;
  const change =
    (heat / GAS) * (1 / ROOM - 1 / kelvin) +
    (cp / GAS) * (ROOM / kelvin - 1 + Math.log(kelvin / ROOM));
  return pk - change / Math.LN10;
};

/** Ionic strength at which the Davies term is largest. Beyond it the equation turns the wrong way, so the term is held. */
const DAVIES_PEAK = 0.394;

/** Gives the logarithm of an activity coefficient per squared charge, by the Davies equation. */
const daviesTerm = (ionic: number, celsius: number): number => {
  const a = 0.4918 + 6.614e-4 * celsius + 4.975e-6 * celsius ** 2;
  const held = Math.min(ionic, DAVIES_PEAK);
  const root = Math.sqrt(held);
  return a * (root / (1 + root) - 0.3 * held);
};

/** Gives the ion product of water as a pK at a temperature (25 °C: 13.995, enthalpy 55.81 kJ/mol). */
const waterPk = (celsius: number): number =>
  pkAt({ pk: 13.995, heat: 55.81, capacity: -224 }, celsius);

type State = {
  /** Strong base minus strong acid that the pH calls for, in mol/L. */
  alkali: number;
  ionic: number;
  /** Effective pK values in this solution. */
  pks: number[];
};

/** Works out how much strong base a solution holds at a pH, with the ionic strength found by repeating. */
export const stateAt = (
  { charge, steps }: BufferSystem,
  ph: number,
  molar: number,
  celsius: number,
): State => {
  const base = steps.map((step) => pkAt(step, celsius));
  let ionic = molar;
  let alkali = 0;
  let pks = base;
  for (let round = 0; round < 60; round += 1) {
    const term = daviesTerm(ionic, celsius);
    pks = base.map((pk, index) => pk + (2 * (charge - index) - 1) * term);
    // Shares of each form, starting from the one with all hydrogen ions on.
    const weights = [1];
    pks.forEach((pk) => weights.push(weights.at(-1)! * 10 ** (ph - pk)));
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    const hydrogen = 10 ** (term - ph);
    const hydroxide = 10 ** (ph - waterPk(celsius) + term);
    let net = hydrogen - hydroxide;
    let squares = hydrogen + hydroxide;
    weights.forEach((weight, index) => {
      const amount = (molar * weight) / total;
      net += amount * (charge - index);
      squares += amount * (charge - index) ** 2;
    });
    alkali = -net;
    // Sodium or chloride makes up for the charge of the buffer.
    const next = (squares + Math.abs(alkali)) / 2;
    if (Math.abs(next - ionic) < 1e-9) break;
    ionic = (ionic + next) / 2;
  }
  return { alkali, ionic, pks };
};

export type BufferPlan = {
  /** Moles of each ingredient per litre, in the order of the recipe. */
  amounts: [number, number];
  ionic: number;
  /** Effective pK closest to the pH. */
  pk: number;
  /** mol/L of strong acid or base that shift the pH by about one unit. */
  capacity: number;
};

/** Splits a buffer into its two ingredients. Undefined when the recipe can't reach the pH. */
export const planBuffer = (
  system: BufferSystem,
  recipe: Recipe,
  ph: number,
  molar: number,
  celsius: number,
): BufferPlan | undefined => {
  const { alkali, ionic, pks } = stateAt(system, ph, molar, celsius);
  const [first, second] = recipe.parts;
  // Two conditions: the buffer adds up to `molar` and the strong base to `alkali`.
  const determinant =
    first.buffer * second.alkali - second.buffer * first.alkali;
  const one = (molar * second.alkali - second.buffer * alkali) / determinant;
  const two = (first.buffer * alkali - molar * first.alkali) / determinant;
  if (!(one >= 0) || !(two >= 0)) return undefined;
  const delta = 0.05;
  const capacity =
    (stateAt(system, ph + delta, molar, celsius).alkali -
      stateAt(system, ph - delta, molar, celsius).alkali) /
    (2 * delta);
  return {
    amounts: [one, two],
    ionic,
    pk: pks.reduce((best, pk) =>
      Math.abs(pk - ph) < Math.abs(best - ph) ? pk : best,
    ),
    capacity,
  };
};

/** Finds the pH of a buffer that holds a known amount of strong base, in mol/L. */
export const phOf = (
  system: BufferSystem,
  alkali: number,
  molar: number,
  celsius: number,
): number => {
  let [low, high] = [0, 14];
  for (let round = 0; round < 50; round += 1) {
    const middle = (low + high) / 2;
    if (stateAt(system, middle, molar, celsius).alkali < alkali) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
};

/** Finds the pH that the same mixture shows at another temperature. */
export const phAt = (
  system: BufferSystem,
  ph: number,
  molar: number,
  from: number,
  to: number,
): number => phOf(system, stateAt(system, ph, molar, from).alkali, molar, to);
