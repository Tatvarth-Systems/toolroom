/** A chemical that labs use often. `also` holds trade names and other spellings. */
export type Reagent = {
  name: string;
  formula: string;
  cas: string;
  also?: readonly string[];
};

/** Common lab chemicals. Every CAS number and formula was compared with PubChem on 2026-12-30. */
export const REAGENTS: readonly Reagent[] = [
  {
    name: "Acetic acid",
    formula: "CH3COOH",
    cas: "64-19-7",
    also: ["ethanoic acid", "glacial acetic acid"],
  },
  { name: "Acetone", formula: "(CH3)2CO", cas: "67-64-1", also: ["propanone"] },
  {
    name: "Acetonitrile",
    formula: "CH3CN",
    cas: "75-05-8",
    also: ["ACN", "MeCN"],
  },
  {
    name: "Aluminium chloride hexahydrate",
    formula: "AlCl3·6H2O",
    cas: "7784-13-6",
  },
  {
    name: "Aluminium sulfate",
    formula: "Al2(SO4)3",
    cas: "10043-01-3",
    also: ["alum", "aluminium sulphate", "aluminum sulfate"],
  },
  {
    name: "Ammonia",
    formula: "NH3",
    cas: "7664-41-7",
    also: ["ammonia solution"],
  },
  { name: "Ammonium acetate", formula: "CH3COONH4", cas: "631-61-8" },
  { name: "Ammonium bicarbonate", formula: "NH4HCO3", cas: "1066-33-7" },
  {
    name: "Ammonium chloride",
    formula: "NH4Cl",
    cas: "12125-02-9",
    also: ["sal ammoniac"],
  },
  { name: "Ammonium dichromate", formula: "(NH4)2Cr2O7", cas: "7789-09-5" },
  {
    name: "Ammonium iron(II) sulfate hexahydrate",
    formula: "(NH4)2Fe(SO4)2·6H2O",
    cas: "7783-85-9",
    also: ["FAS", "Mohr's salt", "ferrous ammonium sulphate"],
  },
  { name: "Ammonium nitrate", formula: "NH4NO3", cas: "6484-52-2" },
  {
    name: "Ammonium oxalate monohydrate",
    formula: "(NH4)2C2O4·H2O",
    cas: "6009-70-7",
  },
  {
    name: "Ammonium sulfate",
    formula: "(NH4)2SO4",
    cas: "7783-20-2",
    also: ["ammonium sulphate"],
  },
  { name: "Ammonium thiocyanate", formula: "NH4SCN", cas: "1762-95-4" },
  {
    name: "Ascorbic acid",
    formula: "C6H8O6",
    cas: "50-81-7",
    also: ["vitamin C"],
  },
  {
    name: "Barium chloride dihydrate",
    formula: "BaCl2·2H2O",
    cas: "10326-27-9",
  },
  {
    name: "Barium hydroxide octahydrate",
    formula: "Ba(OH)2·8H2O",
    cas: "12230-71-6",
  },
  {
    name: "Barium sulfate",
    formula: "BaSO4",
    cas: "7727-43-7",
    also: ["barium sulphate"],
  },
  { name: "Benzoic acid", formula: "C6H5COOH", cas: "65-85-0" },
  { name: "Boric acid", formula: "H3BO3", cas: "10043-35-3" },
  {
    name: "Calcium carbonate",
    formula: "CaCO3",
    cas: "471-34-1",
    also: ["limestone", "chalk"],
  },
  { name: "Calcium chloride", formula: "CaCl2", cas: "10043-52-4" },
  {
    name: "Calcium chloride dihydrate",
    formula: "CaCl2·2H2O",
    cas: "10035-04-8",
  },
  {
    name: "Calcium hydroxide",
    formula: "Ca(OH)2",
    cas: "1305-62-0",
    also: ["slaked lime", "hydrated lime"],
  },
  {
    name: "Calcium hypochlorite",
    formula: "Ca(ClO)2",
    cas: "7778-54-3",
    also: ["bleaching powder", "HTH"],
  },
  {
    name: "Calcium oxide",
    formula: "CaO",
    cas: "1305-78-8",
    also: ["quicklime", "burnt lime"],
  },
  {
    name: "Calcium sulfate dihydrate",
    formula: "CaSO4·2H2O",
    cas: "10101-41-4",
    also: ["gypsum"],
  },
  {
    name: "Chloroform",
    formula: "CHCl3",
    cas: "67-66-3",
    also: ["trichloromethane"],
  },
  {
    name: "Citric acid",
    formula: "C6H8O7",
    cas: "77-92-9",
    also: ["citric acid anhydrous"],
  },
  { name: "Citric acid monohydrate", formula: "C6H8O7·H2O", cas: "5949-29-1" },
  {
    name: "Copper(II) sulfate",
    formula: "CuSO4",
    cas: "7758-98-7",
    also: ["copper sulphate anhydrous"],
  },
  {
    name: "Copper(II) sulfate pentahydrate",
    formula: "CuSO4·5H2O",
    cas: "7758-99-8",
    also: ["blue vitriol", "copper sulphate", "bluestone"],
  },
  {
    name: "Dichloromethane",
    formula: "CH2Cl2",
    cas: "75-09-2",
    also: ["DCM", "methylene chloride"],
  },
  {
    name: "Dipotassium hydrogen phosphate",
    formula: "K2HPO4",
    cas: "7758-11-4",
    also: ["dipotassium phosphate"],
  },
  {
    name: "Disodium EDTA dihydrate",
    formula: "C10H14N2Na2O8·2H2O",
    cas: "6381-92-6",
    also: ["EDTA disodium salt", "Na2EDTA"],
  },
  {
    name: "Disodium hydrogen phosphate",
    formula: "Na2HPO4",
    cas: "7558-79-4",
    also: ["disodium phosphate"],
  },
  {
    name: "Disodium hydrogen phosphate dodecahydrate",
    formula: "Na2HPO4·12H2O",
    cas: "10039-32-4",
  },
  {
    name: "Ethanol",
    formula: "C2H5OH",
    cas: "64-17-5",
    also: ["ethyl alcohol", "alcohol"],
  },
  { name: "Ethyl acetate", formula: "CH3COOC2H5", cas: "141-78-6" },
  {
    name: "Ethylene glycol",
    formula: "C2H6O2",
    cas: "107-21-1",
    also: ["MEG", "monoethylene glycol"],
  },
  { name: "Formaldehyde", formula: "HCHO", cas: "50-00-0", also: ["formalin"] },
  {
    name: "Formic acid",
    formula: "HCOOH",
    cas: "64-18-6",
    also: ["methanoic acid"],
  },
  {
    name: "Glucose",
    formula: "C6H12O6",
    cas: "50-99-7",
    also: ["dextrose", "D-glucose"],
  },
  {
    name: "Glycerol",
    formula: "C3H8O3",
    cas: "56-81-5",
    also: ["glycerine", "glycerin"],
  },
  { name: "Glycine", formula: "NH2CH2COOH", cas: "56-40-6" },
  { name: "Hexane", formula: "C6H14", cas: "110-54-3", also: ["n-hexane"] },
  {
    name: "Hydrochloric acid",
    formula: "HCl",
    cas: "7647-01-0",
    also: ["hydrogen chloride", "muriatic acid"],
  },
  {
    name: "Hydrofluoric acid",
    formula: "HF",
    cas: "7664-39-3",
    also: ["hydrogen fluoride"],
  },
  { name: "Hydrogen peroxide", formula: "H2O2", cas: "7722-84-1" },
  {
    name: "Hydroxylamine hydrochloride",
    formula: "NH2OH·HCl",
    cas: "5470-11-1",
  },
  { name: "Iodine", formula: "I2", cas: "7553-56-2" },
  {
    name: "Iron(II) sulfate heptahydrate",
    formula: "FeSO4·7H2O",
    cas: "7782-63-0",
    also: ["ferrous sulphate", "green vitriol"],
  },
  {
    name: "Iron(III) chloride",
    formula: "FeCl3",
    cas: "7705-08-0",
    also: ["ferric chloride"],
  },
  {
    name: "Iron(III) chloride hexahydrate",
    formula: "FeCl3·6H2O",
    cas: "10025-77-1",
  },
  {
    name: "Isopropyl alcohol",
    formula: "(CH3)2CHOH",
    cas: "67-63-0",
    also: ["IPA", "2-propanol", "isopropanol"],
  },
  { name: "Lead(II) nitrate", formula: "Pb(NO3)2", cas: "10099-74-8" },
  {
    name: "Magnesium chloride hexahydrate",
    formula: "MgCl2·6H2O",
    cas: "7791-18-6",
  },
  {
    name: "Magnesium oxide",
    formula: "MgO",
    cas: "1309-48-4",
    also: ["magnesia"],
  },
  { name: "Magnesium sulfate", formula: "MgSO4", cas: "7487-88-9" },
  {
    name: "Magnesium sulfate heptahydrate",
    formula: "MgSO4·7H2O",
    cas: "10034-99-8",
    also: ["Epsom salt"],
  },
  {
    name: "Manganese(II) sulfate monohydrate",
    formula: "MnSO4·H2O",
    cas: "10034-96-5",
  },
  { name: "Mercury(II) chloride", formula: "HgCl2", cas: "7487-94-7" },
  { name: "Methane", formula: "CH4", cas: "74-82-8" },
  {
    name: "Methanol",
    formula: "CH3OH",
    cas: "67-56-1",
    also: ["methyl alcohol", "MeOH"],
  },
  {
    name: "Nickel(II) sulfate hexahydrate",
    formula: "NiSO4·6H2O",
    cas: "10101-97-0",
  },
  { name: "Nitric acid", formula: "HNO3", cas: "7697-37-2" },
  { name: "Oxalic acid", formula: "H2C2O4", cas: "144-62-7" },
  { name: "Oxalic acid dihydrate", formula: "H2C2O4·2H2O", cas: "6153-56-6" },
  { name: "Perchloric acid", formula: "HClO4", cas: "7601-90-3" },
  {
    name: "Phenol",
    formula: "C6H5OH",
    cas: "108-95-2",
    also: ["carbolic acid"],
  },
  {
    name: "Phosphoric acid",
    formula: "H3PO4",
    cas: "7664-38-2",
    also: ["orthophosphoric acid"],
  },
  { name: "Potassium bromate", formula: "KBrO3", cas: "7758-01-2" },
  { name: "Potassium bromide", formula: "KBr", cas: "7758-02-3" },
  {
    name: "Potassium carbonate",
    formula: "K2CO3",
    cas: "584-08-7",
    also: ["potash"],
  },
  {
    name: "Potassium chloride",
    formula: "KCl",
    cas: "7447-40-7",
    also: ["muriate of potash"],
  },
  { name: "Potassium chromate", formula: "K2CrO4", cas: "7789-00-6" },
  { name: "Potassium dichromate", formula: "K2Cr2O7", cas: "7778-50-9" },
  {
    name: "Potassium dihydrogen phosphate",
    formula: "KH2PO4",
    cas: "7778-77-0",
    also: ["KDP", "monopotassium phosphate"],
  },
  { name: "Potassium ferricyanide", formula: "K3[Fe(CN)6]", cas: "13746-66-2" },
  {
    name: "Potassium ferrocyanide trihydrate",
    formula: "K4[Fe(CN)6]·3H2O",
    cas: "14459-95-1",
  },
  {
    name: "Potassium hydrogen phthalate",
    formula: "KHC8H4O4",
    cas: "877-24-7",
    also: ["KHP"],
  },
  {
    name: "Potassium hydroxide",
    formula: "KOH",
    cas: "1310-58-3",
    also: ["caustic potash"],
  },
  { name: "Potassium iodate", formula: "KIO3", cas: "7758-05-6" },
  { name: "Potassium iodide", formula: "KI", cas: "7681-11-0" },
  {
    name: "Potassium nitrate",
    formula: "KNO3",
    cas: "7757-79-1",
    also: ["saltpetre"],
  },
  { name: "Potassium permanganate", formula: "KMnO4", cas: "7722-64-7" },
  {
    name: "Potassium sulfate",
    formula: "K2SO4",
    cas: "7778-80-5",
    also: ["sulphate of potash"],
  },
  { name: "Potassium thiocyanate", formula: "KSCN", cas: "333-20-0" },
  { name: "Silver nitrate", formula: "AgNO3", cas: "7761-88-8" },
  { name: "Sodium acetate", formula: "CH3COONa", cas: "127-09-3" },
  {
    name: "Sodium acetate trihydrate",
    formula: "CH3COONa·3H2O",
    cas: "6131-90-4",
  },
  {
    name: "Sodium bicarbonate",
    formula: "NaHCO3",
    cas: "144-55-8",
    also: ["baking soda", "sodium hydrogen carbonate"],
  },
  {
    name: "Sodium bisulfite",
    formula: "NaHSO3",
    cas: "7631-90-5",
    also: ["sodium hydrogen sulphite"],
  },
  {
    name: "Sodium carbonate",
    formula: "Na2CO3",
    cas: "497-19-8",
    also: ["soda ash", "washing soda"],
  },
  {
    name: "Sodium carbonate decahydrate",
    formula: "Na2CO3·10H2O",
    cas: "6132-02-1",
    also: ["washing soda crystals"],
  },
  {
    name: "Sodium chloride",
    formula: "NaCl",
    cas: "7647-14-5",
    also: ["common salt", "table salt"],
  },
  {
    name: "Sodium dihydrogen phosphate",
    formula: "NaH2PO4",
    cas: "7558-80-7",
    also: ["monosodium phosphate"],
  },
  {
    name: "Sodium dihydrogen phosphate dihydrate",
    formula: "NaH2PO4·2H2O",
    cas: "13472-35-0",
  },
  { name: "Sodium fluoride", formula: "NaF", cas: "7681-49-4" },
  {
    name: "Sodium hydroxide",
    formula: "NaOH",
    cas: "1310-73-2",
    also: ["caustic soda", "lye"],
  },
  {
    name: "Sodium hypochlorite",
    formula: "NaClO",
    cas: "7681-52-9",
    also: ["bleach", "liquid chlorine"],
  },
  {
    name: "Sodium metabisulfite",
    formula: "Na2S2O5",
    cas: "7681-57-4",
    also: ["sodium metabisulphite"],
  },
  {
    name: "Sodium molybdate dihydrate",
    formula: "Na2MoO4·2H2O",
    cas: "10102-40-6",
  },
  { name: "Sodium nitrate", formula: "NaNO3", cas: "7631-99-4" },
  { name: "Sodium nitrite", formula: "NaNO2", cas: "7632-00-0" },
  { name: "Sodium oxalate", formula: "Na2C2O4", cas: "62-76-0" },
  {
    name: "Sodium silicate",
    formula: "Na2SiO3",
    cas: "6834-92-0",
    also: ["sodium metasilicate"],
  },
  {
    name: "Sodium sulfate",
    formula: "Na2SO4",
    cas: "7757-82-6",
    also: ["Glauber's salt anhydrous", "sodium sulphate"],
  },
  {
    name: "Sodium sulfide",
    formula: "Na2S",
    cas: "1313-82-2",
    also: ["sodium sulphide"],
  },
  {
    name: "Sodium sulfite",
    formula: "Na2SO3",
    cas: "7757-83-7",
    also: ["sodium sulphite"],
  },
  {
    name: "Sodium tetraborate decahydrate",
    formula: "Na2B4O7·10H2O",
    cas: "1303-96-4",
    also: ["borax"],
  },
  { name: "Sodium thiosulfate", formula: "Na2S2O3", cas: "7772-98-7" },
  {
    name: "Sodium thiosulfate pentahydrate",
    formula: "Na2S2O3·5H2O",
    cas: "10102-17-7",
    also: ["hypo", "sodium thiosulphate"],
  },
  {
    name: "Sucrose",
    formula: "C12H22O11",
    cas: "57-50-1",
    also: ["sugar", "cane sugar"],
  },
  {
    name: "Sulfamic acid",
    formula: "H3NSO3",
    cas: "5329-14-6",
    also: ["sulphamic acid"],
  },
  {
    name: "Sulfuric acid",
    formula: "H2SO4",
    cas: "7664-93-9",
    also: ["sulphuric acid", "oil of vitriol"],
  },
  { name: "Tartaric acid", formula: "C4H6O6", cas: "87-69-4" },
  {
    name: "Tin(II) chloride dihydrate",
    formula: "SnCl2·2H2O",
    cas: "10025-69-1",
    also: ["stannous chloride"],
  },
  {
    name: "Titanium dioxide",
    formula: "TiO2",
    cas: "13463-67-7",
    also: ["titania"],
  },
  {
    name: "Toluene",
    formula: "C7H8",
    cas: "108-88-3",
    also: ["methylbenzene"],
  },
  {
    name: "Triethanolamine",
    formula: "C6H15NO3",
    cas: "102-71-6",
    also: ["TEA"],
  },
  {
    name: "Tris",
    formula: "C4H11NO3",
    cas: "77-86-1",
    also: ["Tris base", "tromethamine", "THAM"],
  },
  {
    name: "Trisodium citrate dihydrate",
    formula: "Na3C6H5O7·2H2O",
    cas: "6132-04-3",
    also: ["sodium citrate"],
  },
  {
    name: "Trisodium phosphate dodecahydrate",
    formula: "Na3PO4·12H2O",
    cas: "10101-89-0",
    also: ["TSP"],
  },
  { name: "Urea", formula: "CO(NH2)2", cas: "57-13-6", also: ["carbamide"] },
  { name: "Water", formula: "H2O", cas: "7732-18-5" },
  { name: "Zinc chloride", formula: "ZnCl2", cas: "7646-85-7" },
  { name: "Zinc oxide", formula: "ZnO", cas: "1314-13-2" },
  {
    name: "Zinc sulfate heptahydrate",
    formula: "ZnSO4·7H2O",
    cas: "7446-20-0",
    also: ["white vitriol", "zinc sulphate"],
  },
];

/** Prepares a name for comparing: small letters, one spelling of sulph-, and no brackets or dashes. */
const nameKey = (text: string): string =>
  text
    .toLowerCase()
    .replaceAll("sulph", "sulf")
    .replace(/alumini?um/g, "aluminium")
    .replace(/[\s\-,()']+/g, " ")
    .trim();

const BY_NAME = new Map(
  REAGENTS.flatMap((reagent) =>
    [reagent.name, ...(reagent.also ?? [])].map(
      (name) => [nameKey(name), reagent] as const,
    ),
  ),
);

/** Finds a chemical by its name or trade name, such as caustic soda. */
export const findByName = (text: string): Reagent | undefined =>
  BY_NAME.get(nameKey(text));

/** Finds the right spelling of a formula typed in the wrong case, such as nacl. */
export const findByCase = (text: string): string | undefined => {
  const typed = text.replace(/\s+/g, "").replace(/[.*•]/g, "·").toLowerCase();
  const matches = REAGENTS.filter(
    ({ formula }) => formula.toLowerCase() === typed,
  );
  return matches.length === 1 ? matches[0].formula : undefined;
};
