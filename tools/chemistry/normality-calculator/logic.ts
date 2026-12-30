export type Reaction = {
  value: string;
  label: string;
  formula: string;
  /** Equivalents in one mole for this reaction. */
  factor: number;
  why: string;
};

/** Substances that are often made up by normality, with the reaction that decides the factor. */
export const REACTIONS: readonly Reaction[] = [
  {
    value: "h2so4",
    label: "Sulfuric acid, both H⁺",
    formula: "H2SO4",
    factor: 2,
    why: "gives 2 H⁺",
  },
  {
    value: "hcl",
    label: "Hydrochloric acid",
    formula: "HCl",
    factor: 1,
    why: "gives 1 H⁺",
  },
  {
    value: "oxalic",
    label: "Oxalic acid dihydrate",
    formula: "H2C2O4·2H2O",
    factor: 2,
    why: "gives 2 H⁺ or 2 electrons",
  },
  {
    value: "khp",
    label: "Potassium hydrogen phthalate",
    formula: "KHC8H4O4",
    factor: 1,
    why: "gives 1 H⁺",
  },
  {
    value: "naoh",
    label: "Sodium hydroxide",
    formula: "NaOH",
    factor: 1,
    why: "takes 1 H⁺",
  },
  {
    value: "koh",
    label: "Potassium hydroxide",
    formula: "KOH",
    factor: 1,
    why: "takes 1 H⁺",
  },
  {
    value: "na2co3",
    label: "Sodium carbonate, to CO₂",
    formula: "Na2CO3",
    factor: 2,
    why: "takes 2 H⁺ with methyl orange",
  },
  {
    value: "na2co3-half",
    label: "Sodium carbonate, to bicarbonate",
    formula: "Na2CO3",
    factor: 1,
    why: "takes 1 H⁺ with phenolphthalein",
  },
  {
    value: "kmno4",
    label: "Potassium permanganate, in acid",
    formula: "KMnO4",
    factor: 5,
    why: "takes 5 electrons and becomes Mn²⁺",
  },
  {
    value: "kmno4-neutral",
    label: "Potassium permanganate, neutral",
    formula: "KMnO4",
    factor: 3,
    why: "takes 3 electrons and becomes MnO₂",
  },
  {
    value: "k2cr2o7",
    label: "Potassium dichromate, in acid",
    formula: "K2Cr2O7",
    factor: 6,
    why: "takes 6 electrons and becomes 2 Cr³⁺",
  },
  {
    value: "thiosulfate",
    label: "Sodium thiosulfate pentahydrate",
    formula: "Na2S2O3·5H2O",
    factor: 1,
    why: "gives 1 electron to iodine",
  },
  {
    value: "iodine",
    label: "Iodine",
    formula: "I2",
    factor: 2,
    why: "takes 2 electrons",
  },
  {
    value: "fas",
    label: "Ferrous ammonium sulfate (Mohr's salt)",
    formula: "(NH4)2Fe(SO4)2·6H2O",
    factor: 1,
    why: "gives 1 electron",
  },
  {
    value: "agno3",
    label: "Silver nitrate",
    formula: "AgNO3",
    factor: 1,
    why: "brings 1 Ag⁺",
  },
];

/** Works out the equivalent weight in grams. */
export const equivalentWeight = (mass: number, factor: number): number =>
  mass / factor;

/** Works out the grams to weigh for a normality; `purity` is in percent. */
export const massForNormality = (
  normality: number,
  litres: number,
  mass: number,
  factor: number,
  purity = 100,
): number =>
  (normality * litres * equivalentWeight(mass, factor) * 100) / purity;
