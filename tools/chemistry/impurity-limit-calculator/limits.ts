/**
 * Acceptable intakes for a lifetime, in ng a day. NDMA, NDEA: EMA/409815/2020 Rev. 24. Categories:
 * EMA/451665/2023 (12 October 2023). FDA's list of acceptable intakes uses 26.5 instead of 18 for category 1.
 * Read 30 and 31 December 2026.
 */
export const INTAKES = [
  { value: "ndma", label: "NDMA, 96 ng a day", intake: 96 },
  { value: "ndea", label: "NDEA, 26.5 ng a day", intake: 26.5 },
  { value: "one-eu", label: "Category 1, EMA, 18 ng", intake: 18 },
  { value: "one-us", label: "Category 1, FDA, 26.5 ng", intake: 26.5 },
  { value: "two", label: "Category 2, 100 ng", intake: 100 },
  { value: "three", label: "Category 3, 400 ng", intake: 400 },
  { value: "four", label: "Category 4 or 5, 1500 ng", intake: 1500 },
  { value: "own", label: "Another intake", intake: undefined },
] as const;

/** Factors for treatments shorter than a lifetime, as in Q&A 24 of the same EMA document. EMA rounds the third to 6.7, FDA (24 September 2026) has 6.67. */
export const DURATIONS = [
  { value: "life", label: "More than 10 years", factor: 1 },
  { value: "years", label: "Over 1 and up to 10 years", factor: 6.67 },
  { value: "year", label: "Over 1 and up to 12 months", factor: 13.3 },
  { value: "month", label: "Up to 1 month", factor: 80 },
] as const;

export type Solvent = {
  name: string;
  solventClass: 1 | 2 | 3;
  /** Permitted daily exposure in mg; class 1 has only a limit in ppm. */
  exposure?: number;
  /** Limit in ppm that fits any product of up to 10 g a day. */
  ppm: number;
};

/** Class 2 solvents: permitted daily exposure in mg and the limit in ppm. */
const CLASS_2: readonly (readonly [string, number, number])[] = [
  ["Acetonitrile", 4.1, 410],
  ["Chlorobenzene", 3.6, 360],
  ["Chloroform", 0.6, 60],
  ["Cumene", 0.7, 70],
  ["Cyclohexane", 38.8, 3880],
  ["Cyclopentyl methyl ether", 15, 1500],
  ["1,2-Dichloroethene", 18.7, 1870],
  ["Dichloromethane", 6, 600],
  ["1,2-Dimethoxyethane", 1, 100],
  ["N,N-Dimethylacetamide", 10.9, 1090],
  ["N,N-Dimethylformamide", 8.8, 880],
  ["1,4-Dioxane", 3.8, 380],
  ["2-Ethoxyethanol", 1.6, 160],
  ["Ethylene glycol", 6.2, 620],
  ["Formamide", 2.2, 220],
  ["Hexane", 2.9, 290],
  ["Methanol", 30, 3000],
  ["2-Methoxyethanol", 0.5, 50],
  ["Methyl butyl ketone", 0.5, 50],
  ["Methylcyclohexane", 11.8, 1180],
  ["Methyl isobutyl ketone", 45, 4500],
  ["N-Methylpyrrolidone", 5.3, 530],
  ["Nitromethane", 0.5, 50],
  ["Pyridine", 2, 200],
  ["Sulfolane", 1.6, 160],
  ["tert-Butyl alcohol", 35, 3500],
  ["Tetrahydrofuran", 7.2, 720],
  ["Tetralin", 1, 100],
  ["Toluene", 8.9, 890],
  ["1,1,2-Trichloroethene", 0.8, 80],
  ["Xylene", 21.7, 2170],
];

const CLASS_1: readonly (readonly [string, number])[] = [
  ["Benzene", 2],
  ["Carbon tetrachloride", 4],
  ["1,2-Dichloroethane", 5],
  ["1,1-Dichloroethene", 8],
  ["1,1,1-Trichloroethane", 1500],
];

const CLASS_3 = [
  "Acetic acid",
  "Acetone",
  "Anisole",
  "1-Butanol",
  "2-Butanol",
  "Butyl acetate",
  "tert-Butyl methyl ether",
  "Dimethyl sulfoxide",
  "Ethanol",
  "Ethyl acetate",
  "Ethyl ether",
  "Ethyl formate",
  "Formic acid",
  "Heptane",
  "Isobutyl acetate",
  "Isopropyl acetate",
  "Methyl acetate",
  "3-Methyl-1-butanol",
  "Methyl ethyl ketone",
  "2-Methyl-1-propanol",
  "2-Methyltetrahydrofuran",
  "Pentane",
  "1-Pentanol",
  "1-Propanol",
  "2-Propanol",
  "Propyl acetate",
  "Triethylamine",
];

/** Residual solvents of ICH Q3C(R9), tables 1 to 3 (January 2024), read 30 December 2026. */
export const SOLVENTS: readonly Solvent[] = [
  ...CLASS_1.map(([name, ppm]) => ({ name, solventClass: 1 as const, ppm })),
  ...CLASS_2.map(([name, exposure, ppm]) => ({
    name,
    solventClass: 2 as const,
    exposure,
    ppm,
  })),
  ...CLASS_3.map((name) => ({
    name,
    solventClass: 3 as const,
    exposure: 50,
    ppm: 5000,
  })),
];
