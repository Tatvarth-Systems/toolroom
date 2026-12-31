/** Storage groups by hazard. */
export const GROUPS = {
  acid: "Inorganic acid",
  oxidizingAcid: "Oxidizing acid (nitric, perchloric)",
  organicAcid: "Organic acid",
  base: "Alkali or amine",
  oxidizer: "Oxidizer",
  bleach: "Hypochlorite (bleach)",
  solvent: "Flammable or organic solvent",
  combustible: "Other organic that can burn",
  toxic: "Toxic, inorganic",
  toxicOrganic: "Toxic, organic",
  cyanide: "Cyanide",
  sulfide: "Sulfide",
  water: "Reacts with water",
  pyrophoric: "Catches fire in air",
  peroxide: "Organic peroxide",
  flammableGas: "Flammable gas cylinder",
  oxidizingGas: "Oxygen or oxidizing gas cylinder",
  general: "None of these (low hazard)",
} as const;
export type Group = keyof typeof GROUPS;

/** "apart" is another cupboard, "tray" the same room but so that leaks can't meet. */
export type Level = "apart" | "tray";
export type Rule = { level: Level; reason: string };

const ACIDS: readonly Group[] = ["acid", "oxidizingAcid", "organicAcid"];
const BURNS: readonly Group[] = ["solvent", "combustible", "toxicOrganic"];

type Entry = [
  first: readonly Group[],
  second: readonly Group[],
  level: Level,
  reason: string,
];

/**
 * Pairs that don't belong together; the first match counts. Pairs of the classic groups follow the
 * storage matrix of Georgia Tech's safety office, pairs marked "tray" the "O" entries for corrosives
 * and oxidizers in the US transport table (49 CFR 177.848), and oxygen the US rule for cylinders
 * (29 CFR 1910.253). Hypochlorite, cyanide and sulfide are split off because acid frees a toxic gas
 * from them. The matrix leaves water-reactive chemicals beside solvents open; Cornell's list of incompatible
 * chemicals and PubChem's safety pages for sodium and lithium aluminium hydride keep them apart. Read on
 * 2026-12-31.
 */
const ENTRIES: readonly Entry[] = [
  [["cyanide"], ACIDS, "apart", "Acid frees hydrogen cyanide, a deadly gas"],
  [["sulfide"], ACIDS, "apart", "Acid frees hydrogen sulfide, a deadly gas"],
  [["bleach"], ACIDS, "apart", "Acid frees chlorine, a toxic gas"],
  [
    ["pyrophoric"],
    [
      "acid",
      "oxidizingAcid",
      "organicAcid",
      "base",
      "oxidizer",
      "bleach",
      "solvent",
      "combustible",
      "toxic",
      "toxicOrganic",
      "cyanide",
      "sulfide",
      "water",
      "peroxide",
      "flammableGas",
      "oxidizingGas",
    ],
    "apart",
    "Self-igniting chemicals need a place of their own, under inert gas or as the supplier says",
  ],
  [
    ["peroxide"],
    [
      "acid",
      "oxidizingAcid",
      "organicAcid",
      "base",
      "oxidizer",
      "bleach",
      "solvent",
      "combustible",
      "toxic",
      "toxicOrganic",
      "cyanide",
      "sulfide",
      "water",
      "flammableGas",
      "oxidizingGas",
    ],
    "apart",
    "Organic peroxides can explode and need a cool place of their own",
  ],
  [
    ["oxidizingGas"],
    [...BURNS, "flammableGas", "water"],
    "apart",
    "Oxygen feeds a fire. The US rule asks for 20 ft (6.1 m) or a fire-resistant wall 5 ft high",
  ],
  [
    ["oxidizer", "bleach", "oxidizingAcid"],
    ["flammableGas"],
    "apart",
    "Oxidizers feed a fire",
  ],
  [
    ["oxidizer", "bleach"],
    [...BURNS, "organicAcid"],
    "apart",
    "Oxidizers can set organic chemicals on fire",
  ],
  [
    ["oxidizer", "bleach"],
    ["water"],
    "apart",
    "Water-reactive chemicals are strong reducers and can react violently",
  ],
  [
    ["oxidizingAcid"],
    [...BURNS, "organicAcid"],
    "apart",
    "Oxidizing acids can set organic chemicals on fire",
  ],
  [
    ACIDS,
    ["base"],
    "apart",
    "Acid and alkali react with much heat and spatter",
  ],
  [
    ACIDS,
    ["water"],
    "apart",
    "Acids contain water and react violently, often giving off hydrogen",
  ],
  [
    ACIDS,
    ["toxic", "toxicOrganic"],
    "apart",
    "Acid can free toxic gas or spread the poison in a spill",
  ],
  [
    ["acid"],
    ["organicAcid"],
    "apart",
    "Strong inorganic acids can react with organic acids and give off heat",
  ],
  [
    ["acid"],
    ["solvent", "combustible"],
    "apart",
    "Strong acids can react with organics, and a fire would release acid fumes",
  ],
  [
    ["base"],
    ["solvent", "toxicOrganic"],
    "apart",
    "Alkalis react with many organics, and some chlorinated ones violently",
  ],
  [["base"], ["water"], "apart", "Alkali solutions contain water"],
  [
    ["water"],
    ["solvent", "combustible", "flammableGas"],
    "apart",
    "Reactive metals and hydrides react violently with alcohols and chlorinated solvents, and water can't be used on a fire",
  ],
  [
    ["toxic", "cyanide", "sulfide"],
    ["solvent", "toxicOrganic"],
    "apart",
    "A solvent fire would spread the poison",
  ],
  [
    ["toxic", "cyanide", "sulfide", "toxicOrganic"],
    ["water"],
    "apart",
    "Water-reactive chemicals need a dry place of their own",
  ],
  [
    ["toxicOrganic"],
    ["toxicOrganic"],
    "tray",
    "Organic poisons differ widely; read section 7 and 10 of both sheets",
  ],
  [
    ["acid"],
    ["oxidizingAcid"],
    "tray",
    "Nitric acid gives off toxic gases with hydrochloric acid, so use separate trays",
  ],
  [
    ["acid", "oxidizingAcid", "base"],
    ["oxidizer"],
    "tray",
    "Corrosives and oxidizers must not meet in a leak",
  ],
  [
    ["base"],
    ["bleach"],
    "tray",
    "Corrosives and oxidizers must not meet in a leak",
  ],
  [
    ["cyanide", "sulfide"],
    ["oxidizer", "bleach"],
    "apart",
    "Oxidizers react violently with cyanides and sulfides",
  ],
  [
    ["flammableGas", "oxidizingGas"],
    ["acid", "oxidizingAcid", "organicAcid", "bleach"],
    "tray",
    "Acid and chlorine fumes corrode valves and cylinders",
  ],
];

/** Finds the rule for two storage groups, if there is one. */
export const ruleOf = (one: Group, other: Group): Rule | undefined => {
  const entry = ENTRIES.find(
    ([first, second]) =>
      (first.includes(one) && second.includes(other)) ||
      (first.includes(other) && second.includes(one)),
  );
  return entry && { level: entry[2], reason: entry[3] };
};

/** Groups of chemicals by the names in the reagent list, and of others that labs keep. */
const MEMBERS: Partial<Record<Group, readonly string[]>> = {
  acid: [
    "Hydrochloric acid",
    "Sulfuric acid",
    "Phosphoric acid",
    "Hydrofluoric acid",
    "Sulfamic acid",
    "Hydrobromic acid",
  ],
  oxidizingAcid: ["Nitric acid", "Perchloric acid", "Chromic acid"],
  organicAcid: [
    "Acetic acid",
    "Formic acid",
    "Citric acid",
    "Citric acid monohydrate",
    "Oxalic acid",
    "Oxalic acid dihydrate",
    "Tartaric acid",
    "Benzoic acid",
    "Ascorbic acid",
    "Trichloroacetic acid",
    "Lactic acid",
  ],
  base: [
    "Ammonia",
    "Sodium hydroxide",
    "Potassium hydroxide",
    "Calcium hydroxide",
    "Calcium oxide",
    "Barium hydroxide octahydrate",
    "Sodium carbonate",
    "Sodium carbonate decahydrate",
    "Potassium carbonate",
    "Sodium silicate",
    "Trisodium phosphate dodecahydrate",
    "Triethanolamine",
    "Monoethanolamine",
    "Diethylamine",
    "Triethylamine",
  ],
  oxidizer: [
    "Hydrogen peroxide",
    "Potassium permanganate",
    "Potassium dichromate",
    "Potassium chromate",
    "Ammonium dichromate",
    "Ammonium nitrate",
    "Potassium nitrate",
    "Sodium nitrate",
    "Sodium nitrite",
    "Silver nitrate",
    "Lead(II) nitrate",
    "Potassium bromate",
    "Potassium iodate",
    "Iodine",
    "Potassium chlorate",
    "Sodium chlorate",
    "Ammonium persulfate",
    "Potassium persulfate",
  ],
  bleach: ["Sodium hypochlorite", "Calcium hypochlorite"],
  solvent: [
    "Acetone",
    "Acetonitrile",
    "Methanol",
    "Ethanol",
    "Isopropyl alcohol",
    "Ethyl acetate",
    "Hexane",
    "Toluene",
    "Chloroform",
    "Dichloromethane",
    "Diethyl ether",
    "Petroleum ether",
    "Tetrahydrofuran",
    "Xylene",
    "Cyclohexane",
    "Heptane",
    "Butanol",
    "Methyl ethyl ketone",
  ],
  combustible: [
    "Glycerol",
    "Ethylene glycol",
    "Propylene glycol",
    "Glucose",
    "Sucrose",
  ],
  toxic: [
    "Mercury(II) chloride",
    "Barium chloride dihydrate",
    "Sodium fluoride",
    "Nickel(II) sulfate hexahydrate",
    "Sodium azide",
    "Mercury",
  ],
  toxicOrganic: ["Phenol", "Formaldehyde", "Aniline"],
  cyanide: ["Sodium cyanide", "Potassium cyanide"],
  sulfide: ["Sodium sulfide", "Ammonium sulfide"],
  water: [
    "Sodium",
    "Potassium",
    "Lithium",
    "Calcium carbide",
    "Sodium borohydride",
    "Sodium hydride",
    "Lithium aluminium hydride",
    "Phosphorus pentoxide",
    "Thionyl chloride",
    "Acetyl chloride",
  ],
  pyrophoric: ["Butyllithium", "White phosphorus"],
  peroxide: ["Benzoyl peroxide", "Peracetic acid"],
  flammableGas: ["Methane", "Hydrogen", "Acetylene", "LPG", "Propane"],
  oxidizingGas: ["Oxygen", "Nitrous oxide"],
  general: [
    "Aluminium chloride hexahydrate",
    "Aluminium sulfate",
    "Ammonium acetate",
    "Ammonium bicarbonate",
    "Ammonium chloride",
    "Ammonium iron(II) sulfate hexahydrate",
    "Ammonium oxalate monohydrate",
    "Ammonium sulfate",
    "Ammonium thiocyanate",
    "Barium sulfate",
    "Boric acid",
    "Calcium carbonate",
    "Calcium chloride",
    "Calcium chloride dihydrate",
    "Calcium sulfate dihydrate",
    "Copper(II) sulfate",
    "Copper(II) sulfate pentahydrate",
    "Dipotassium hydrogen phosphate",
    "Disodium EDTA dihydrate",
    "Disodium hydrogen phosphate",
    "Disodium hydrogen phosphate dodecahydrate",
    "Glycine",
    "Iron(II) sulfate heptahydrate",
    "Magnesium chloride hexahydrate",
    "Magnesium oxide",
    "Magnesium sulfate",
    "Magnesium sulfate heptahydrate",
    "Manganese(II) sulfate monohydrate",
    "Potassium bromide",
    "Potassium chloride",
    "Potassium dihydrogen phosphate",
    "Potassium ferricyanide",
    "Potassium ferrocyanide trihydrate",
    "Potassium hydrogen phthalate",
    "Potassium iodide",
    "Potassium sulfate",
    "Potassium thiocyanate",
    "Sodium acetate",
    "Sodium acetate trihydrate",
    "Sodium bicarbonate",
    "Sodium bisulfite",
    "Sodium chloride",
    "Sodium dihydrogen phosphate",
    "Sodium dihydrogen phosphate dihydrate",
    "Sodium metabisulfite",
    "Sodium molybdate dihydrate",
    "Sodium oxalate",
    "Sodium sulfate",
    "Sodium sulfite",
    "Sodium tetraborate decahydrate",
    "Sodium thiosulfate",
    "Sodium thiosulfate pentahydrate",
    "Titanium dioxide",
    "Tris",
    "Trisodium citrate dihydrate",
    "Urea",
    "Water",
    "Zinc oxide",
    "Zinc sulfate heptahydrate",
  ],
};

/** Names from the lists above with their group. */
export const GROUP_BY_NAME: ReadonlyMap<string, Group> = new Map(
  Object.entries(MEMBERS).flatMap(([group, names]) =>
    names.map((name) => [name.toLowerCase(), group as Group] as const),
  ),
);

/** Liquid acids that also burn, so they count twice. */
export const ALSO: Readonly<Record<string, Group>> = {
  "acetic acid": "solvent",
  "formic acid": "solvent",
  "lead(ii) nitrate": "toxic",
  triethylamine: "solvent",
  diethylamine: "solvent",
};

type Special = Rule & {
  one: RegExp;
  other: RegExp;
  /** Groups the second one may belong to instead of matching by name. */
  groups?: readonly Group[];
};

const STRONG_ACIDS: readonly Group[] = ["acid", "oxidizingAcid"];
const NONE = /^$/;

/** Well-known pairs that the groups alone would miss or understate. */
export const SPECIALS: readonly Special[] = [
  {
    one: /^(sodium|potassium|lithium)$|hydride/,
    other: /thionyl chloride|acetyl chloride/,
    level: "apart",
    reason: "Reactive metals and hydrides react violently with acid chlorides",
  },
  {
    one: /^white phosphorus$/,
    other: /butyllithium/,
    level: "apart",
    reason: "One is kept under water, the other must never meet water",
  },
  {
    one: /perchloric/,
    other: /sulfuric/,
    level: "apart",
    reason:
      "Concentrated sulfuric acid takes the water out of perchloric acid, which can then explode",
  },
  {
    one: /chlorate$|permanganate/,
    other: /^ammonium/,
    level: "apart",
    reason: "Ammonium salts form explosive mixtures with this oxidizer",
  },
  {
    one: /sodium azide/,
    other: /^lead|^silver|^mercury|^copper/,
    level: "apart",
    reason: "Azide forms explosive solids with heavy metals",
  },
  {
    one: /sodium azide/,
    other: NONE,
    groups: ["oxidizer", "bleach"],
    level: "apart",
    reason: "Oxidizers react violently with azide",
  },
  {
    one: /sulfite|thiosulfate|thiocyanate|ferrocyanide/,
    other: NONE,
    groups: ["oxidizer", "bleach"],
    level: "apart",
    reason: "This salt is a reducer and can react violently with oxidizers",
  },
  {
    // Organic solids that are harmless otherwise.
    one: /^glycine$|^tris$|^urea$|acetate|citrate|oxalate|phthalate|edta/,
    other: NONE,
    groups: ["oxidizer", "bleach", "oxidizingAcid"],
    level: "apart",
    reason: "Oxidizers can set organic chemicals on fire",
  },
  {
    one: /hydrogen peroxide/,
    other: /^mercury|^silver|^lead|chromate|^iodine$/,
    level: "apart",
    reason: "Metals, their salts and iodine can break peroxide down violently",
  },
  {
    one: /^ammonia$|^acetylene$/,
    other: /^mercury|^silver|^copper/,
    level: "apart",
    reason: "It can form explosive solids with this metal or its salts",
  },
  {
    one: /^calcium oxide$/,
    other: /^water$/,
    level: "apart",
    reason: "Quicklime and water give off enough heat to start a fire",
  },
  {
    one: /^(sodium|potassium|calcium) (hydroxide|oxide)$|^barium hydroxide/,
    other: /^ammonium/,
    level: "tray",
    reason: "Strong alkali frees ammonia gas from ammonium salts",
  },
  {
    one: /hypochlorite/,
    other: /^ammoni|^urea$|amine/,
    level: "apart",
    reason:
      "Bleach with ammonia, ammonium salts, urea or amines forms toxic and explosive chloramines",
  },
  {
    one: /hypochlorite/,
    other: /hydrogen peroxide/,
    level: "apart",
    reason: "They react and give off oxygen, with heat",
  },
  {
    one: /permanganate/,
    other: /hydrochloric/,
    level: "apart",
    reason: "Hydrochloric acid gives off chlorine with permanganate",
  },
  {
    one: /permanganate/,
    other: /sulfuric/,
    level: "apart",
    reason:
      "Concentrated sulfuric acid forms an explosive compound with permanganate",
  },
  {
    one: /permanganate/,
    other: NONE,
    groups: STRONG_ACIDS,
    level: "apart",
    reason: "Strong acid makes permanganate an even stronger oxidizer",
  },
  {
    one: /chromate|bromate|iodate|chlorate$/,
    other: /hydrochloric/,
    level: "apart",
    reason: "Hydrochloric acid can give off chlorine with strong oxidizers",
  },
  {
    one: /chlorate$/,
    other: NONE,
    groups: STRONG_ACIDS,
    level: "apart",
    reason: "Strong acid turns chlorates into explosive chlorine dioxide",
  },
  {
    one: /permanganate/,
    other: /hydrogen peroxide/,
    level: "apart",
    reason: "Permanganate breaks peroxide down violently",
  },
  {
    one: /hydrogen peroxide/,
    other: /iodide|iron\(|copper\(|manganese\(/,
    level: "tray",
    reason:
      "Traces of these salts make peroxide break down and build up pressure",
  },
  {
    one: /sulfite|thiosulfate/,
    other: NONE,
    groups: [...STRONG_ACIDS, "organicAcid"],
    level: "apart",
    reason: "Acid frees sulfur dioxide, a toxic gas",
  },
  {
    one: /nitrite/,
    other: NONE,
    groups: [...STRONG_ACIDS, "organicAcid"],
    level: "apart",
    reason: "Acid frees toxic nitrogen oxides",
  },
  {
    one: /nitrite/,
    other: /^ammonium/,
    level: "apart",
    reason: "Ammonium salts with nitrite can break down explosively",
  },
  {
    one: /ferricyanide|ferrocyanide|thiocyanate/,
    other: NONE,
    groups: STRONG_ACIDS,
    level: "apart",
    reason: "Strong acid can free toxic gas such as hydrogen cyanide",
  },
  {
    one: /^ammonia$/,
    other: /^iodine$|silver nitrate/,
    level: "apart",
    reason:
      "Ammonia can form explosive solids with iodine and with silver salts",
  },
  {
    one: /chloroform/,
    other: /hydroxide/,
    level: "apart",
    reason:
      "Strong alkali reacts violently with chloroform, more so with acetone present",
  },
  {
    one: /^water$/,
    // White phosphorus is the odd one: it is kept under water.
    other: /butyllithium/,
    groups: ["water"],
    level: "apart",
    reason: "Reacts with water",
  },
];
