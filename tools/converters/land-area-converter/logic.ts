import type { Unit } from "../_kit/units";

const SQUARE_FOOT = 0.09290304;

/** Builds a unit from its size in square feet, the way local land units are defined. */
const unit = (
  id: string,
  name: string,
  symbol: string,
  squareFeet: number,
  system: string,
  aliases: readonly string[] = [],
  plural = `${name}s`,
): Unit => ({
  id,
  name,
  plural,
  symbol,
  aliases,
  factor: squareFeet * SQUARE_FOOT,
  system,
});

const STANDARD = "Standard";
const REGIONAL = "Used in many states";

// An acre is 43,560 sq ft; a guntha is 1/40, a cent or decimal 1/100, a kanal 1/8 and a marla 1/160 of it.
const COMMON_UNITS: readonly Unit[] = [
  unit(
    "sqft",
    "Square foot",
    "sq ft",
    1,
    STANDARD,
    ["ft²", "sqft"],
    "Square feet",
  ),
  unit(
    "gaj",
    "Square yard (gaj)",
    "gaj",
    9,
    STANDARD,
    ["sq yd", "sq yard", "sq yards", "square yard", "square yards"],
    "Square yards (gaj)",
  ),
  {
    ...unit("sqm", "Square metre", "sq m", 1, STANDARD, [
      "m²",
      "sqm",
      "square meter",
      "square meters",
    ]),
    factor: 1,
  },
  unit("acre", "Acre", "acre", 43560, STANDARD),
  { ...unit("hectare", "Hectare", "ha", 1, STANDARD), factor: 10000 },
  unit(
    "guntha",
    "Guntha",
    "guntha",
    1089,
    REGIONAL,
    ["gunta", "guntas"],
    "Guntha",
  ),
  unit(
    "cent",
    "Cent (decimal)",
    "cent",
    435.6,
    REGIONAL,
    ["cents", "decimal", "decimals", "dismil"],
    "Cents (decimals)",
  ),
  unit("kanal", "Kanal", "kanal", 5445, REGIONAL, [], "Kanal"),
  unit("marla", "Marla", "marla", 272.25, REGIONAL, [], "Marla"),
  unit("ground", "Ground", "ground", 2400, REGIONAL),
];

type Part = { id: string; name: string; perBigha: number };

export type Region = {
  id: string;
  name: string;
  /** Square feet in one bigha. */
  bigha: number;
  /** Smaller units, as how many make a bigha. */
  parts: readonly Part[];
};

const BISWA: Part = { id: "biswa", name: "Biswa", perBigha: 20 };

// Bigha sizes, checked 22 December 2026.
// West Bengal (14,400 sq ft, 20 katha): FAQ of the Directorate of Registration, wbregistration.gov.in.
// Bihar (20 katha of about 1,361 sq ft near Patna, 20 dhur each): Revenue Glossary, biharbhumi.bihar.gov.in.
// Assam (14,400 sq ft, 5 katha of 2,880, lecha or lessa of 144): Glossary of Revenue Terms, lbsnaa.gov.in,
// read 30 December 2026.
// The rest have no official table we could find. They are the sizes in common use, the page says so,
// and visitors can type their own.
export const REGIONS: readonly Region[] = [
  {
    id: "bihar",
    name: "Bihar (Patna area)",
    bigha: 27225,
    parts: [
      { id: "katha", name: "Katha", perBigha: 20 },
      { id: "dhur", name: "Dhur", perBigha: 400 },
    ],
  },
  {
    id: "west-bengal",
    name: "West Bengal",
    bigha: 14400,
    parts: [
      { id: "katha", name: "Katha", perBigha: 20 },
      { id: "chatak", name: "Chatak", perBigha: 320 },
    ],
  },
  {
    id: "assam",
    name: "Assam",
    bigha: 14400,
    parts: [
      { id: "katha", name: "Katha", perBigha: 5 },
      { id: "lecha", name: "Lecha", perBigha: 100 },
    ],
  },
  { id: "up", name: "Uttar Pradesh (pucca)", bigha: 27225, parts: [BISWA] },
  {
    id: "rajasthan-pucca",
    name: "Rajasthan (pucca)",
    bigha: 27225,
    parts: [BISWA],
  },
  {
    id: "rajasthan-kaccha",
    name: "Rajasthan (kaccha)",
    bigha: 17424,
    parts: [BISWA],
  },
  { id: "gujarat", name: "Gujarat (vigha)", bigha: 17424, parts: [] },
  { id: "himachal", name: "Himachal Pradesh", bigha: 8712, parts: [BISWA] },
];

export const CUSTOM_REGION = "custom";

/** Other spellings of the local units. */
const LOCAL_SPELLINGS: Readonly<Record<string, readonly string[]>> = {
  katha: ["kattha", "cottah"],
  lecha: ["lessa"],
};

/** Lists every land unit for a region; `customBigha` is the size typed for a region of one's own. */
export const landUnits = (
  regionId: string,
  customBigha?: number,
): readonly Unit[] => {
  const region = REGIONS.find((candidate) => candidate.id === regionId);
  const bigha = region?.bigha ?? customBigha;
  if (!bigha) return COMMON_UNITS;
  const system = `Bigha units: ${region?.name ?? "your size"}`;
  return [
    ...COMMON_UNITS,
    unit(
      "bigha",
      "Bigha",
      "bigha",
      bigha,
      system,
      ["vigha", "bighas"],
      "Bigha",
    ),
    ...(region?.parts ?? []).map((part) =>
      unit(
        part.id,
        part.name,
        part.id,
        bigha / part.perBigha,
        system,
        LOCAL_SPELLINGS[part.id] ?? [],
        part.name,
      ),
    ),
  ];
};
