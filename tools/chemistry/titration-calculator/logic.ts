/** A titration that the page knows, with the equivalents that decide the sum. */
export type Titration = {
  value: string;
  label: string;
  /** What is found, or the standard that is weighed. */
  formula: string;
  /** What the result is called. */
  name: string;
  titrant: string;
  /** Equivalents in one mole of the substance that is found or weighed. */
  factor: number;
  /** Equivalents in one mole of the titrant. */
  titrantFactor: number;
};

export const ASSAYS: readonly Titration[] = [
  {
    value: "naoh",
    label: "Caustic soda with hydrochloric acid",
    formula: "NaOH",
    name: "sodium hydroxide",
    titrant: "HCl",
    factor: 1,
    titrantFactor: 1,
  },
  {
    value: "soda",
    label: "Soda ash with hydrochloric acid",
    formula: "Na2CO3",
    name: "sodium carbonate",
    titrant: "HCl",
    factor: 2,
    titrantFactor: 1,
  },
  {
    value: "acetic",
    label: "Acetic acid or vinegar with sodium hydroxide",
    formula: "CH3COOH",
    name: "acetic acid",
    titrant: "NaOH",
    factor: 1,
    titrantFactor: 1,
  },
  {
    value: "sulfuric",
    label: "Sulfuric acid with sodium hydroxide",
    formula: "H2SO4",
    name: "sulfuric acid",
    titrant: "NaOH",
    factor: 2,
    titrantFactor: 1,
  },
  {
    value: "hydrochloric",
    label: "Hydrochloric acid with sodium hydroxide",
    formula: "HCl",
    name: "hydrochloric acid",
    titrant: "NaOH",
    factor: 1,
    titrantFactor: 1,
  },
  {
    value: "chloride",
    label: "Chloride with silver nitrate",
    formula: "Cl",
    name: "chloride",
    titrant: "AgNO₃",
    factor: 1,
    titrantFactor: 1,
  },
  {
    value: "calcium",
    label: "Calcium carbonate with EDTA",
    formula: "CaCO3",
    name: "calcium carbonate",
    titrant: "EDTA",
    factor: 1,
    titrantFactor: 1,
  },
  {
    value: "chlorine",
    label: "Available chlorine with thiosulfate",
    formula: "Cl2",
    name: "available chlorine",
    titrant: "Na₂S₂O₃",
    factor: 2,
    titrantFactor: 1,
  },
  {
    value: "iron",
    label: "Iron(II) with dichromate",
    formula: "Fe",
    name: "iron",
    titrant: "K₂Cr₂O₇",
    factor: 1,
    titrantFactor: 6,
  },
  {
    value: "oxalic",
    label: "Oxalic acid with permanganate",
    formula: "H2C2O4",
    name: "oxalic acid",
    titrant: "KMnO₄",
    factor: 2,
    titrantFactor: 5,
  },
];

export const STANDARDS: readonly Titration[] = [
  {
    value: "khp",
    label: "NaOH or KOH with KHP",
    formula: "KHC8H4O4",
    name: "potassium hydrogen phthalate",
    titrant: "alkali",
    factor: 1,
    titrantFactor: 1,
  },
  {
    value: "carbonate",
    label: "HCl with sodium carbonate",
    formula: "Na2CO3",
    name: "sodium carbonate",
    titrant: "HCl",
    factor: 2,
    titrantFactor: 1,
  },
  {
    value: "carbonate-sulfuric",
    label: "H₂SO₄ with sodium carbonate",
    formula: "Na2CO3",
    name: "sodium carbonate",
    titrant: "H₂SO₄",
    factor: 2,
    titrantFactor: 2,
  },
  {
    value: "dichromate",
    label: "Sodium thiosulfate with dichromate",
    formula: "K2Cr2O7",
    name: "potassium dichromate",
    titrant: "Na₂S₂O₃",
    factor: 6,
    titrantFactor: 1,
  },
  {
    value: "oxalate",
    label: "KMnO₄ with oxalic acid dihydrate",
    formula: "H2C2O4·2H2O",
    name: "oxalic acid dihydrate",
    titrant: "KMnO₄",
    factor: 2,
    titrantFactor: 5,
  },
  {
    value: "chloride",
    label: "AgNO₃ with sodium chloride",
    formula: "NaCl",
    name: "sodium chloride",
    titrant: "AgNO₃",
    factor: 1,
    titrantFactor: 1,
  },
  {
    value: "calcium",
    label: "EDTA with calcium carbonate",
    formula: "CaCO3",
    name: "calcium carbonate",
    titrant: "EDTA",
    factor: 1,
    titrantFactor: 1,
  },
  {
    value: "perchloric",
    label: "HClO₄ in acetic acid with KHP",
    formula: "KHC8H4O4",
    name: "potassium hydrogen phthalate",
    titrant: "HClO₄",
    factor: 1,
    titrantFactor: 1,
  },
];

/** Gives the volume that reacted, in mL. In a back titration the blank uses more titrant than the sample. */
export const netVolume = (
  titre: number,
  blank: number,
  isBack: boolean,
): number => (isBack ? blank - titre : titre - blank);

/** Works out the grams of substance found from the volume that reacted; `portion` is how many times the whole is larger than what was titrated. */
export const gramsFound = (
  net: number,
  normality: number,
  mass: number,
  factor: number,
  portion = 1,
): number => ((net * normality) / 1000) * (mass / factor) * portion;

/** Works out the strength of a titrant, in equivalents per litre, from a weighed standard; `purity` is in percent. */
export const titrantNormality = (
  grams: number,
  net: number,
  mass: number,
  factor: number,
  purity = 100,
  portion = 1,
): number => (((grams * purity) / 100 / portion) * factor * 1000) / mass / net;
