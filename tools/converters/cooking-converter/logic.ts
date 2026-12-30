import type { ValueItem } from "@/tools/developer/_kit/value-list";

import { formatQuantity, type Unit } from "../_kit/units";

const US_CUP = 236.5882365;

export type Ingredient = {
  id: string;
  name: string;
  /** Grams in one US cup, measured level. */
  gramsPerCup: number;
  group: "Flour and starch" | "Sugar and sweet" | "Fat" | "Liquid" | "Other";
};

/** Weight of a US cup of a liquid from its density in grams per millilitre. */
const liquid = (density: number): number => density * US_CUP;

// Dry goods, butter and cocoa: King Arthur Baking ingredient weight chart, checked 22 December 2026.
// Liquids use their usual density instead, because that chart rounds a cup of any liquid to 8 ounces.
export const INGREDIENTS: readonly Ingredient[] = [
  {
    id: "plain-flour",
    name: "Plain flour (maida)",
    gramsPerCup: 120,
    group: "Flour and starch",
  },
  {
    id: "wheat-flour",
    name: "Whole wheat flour",
    gramsPerCup: 113,
    group: "Flour and starch",
  },
  {
    id: "bread-flour",
    name: "Bread flour",
    gramsPerCup: 120,
    group: "Flour and starch",
  },
  {
    id: "besan",
    name: "Chickpea flour (besan)",
    gramsPerCup: 85,
    group: "Flour and starch",
  },
  {
    id: "semolina",
    name: "Semolina (suji)",
    gramsPerCup: 163,
    group: "Flour and starch",
  },
  {
    id: "almond-flour",
    name: "Almond flour",
    gramsPerCup: 96,
    group: "Flour and starch",
  },
  {
    id: "cornflour",
    name: "Cornflour (cornstarch)",
    gramsPerCup: 112,
    group: "Flour and starch",
  },
  {
    id: "sugar",
    name: "White sugar",
    gramsPerCup: 198,
    group: "Sugar and sweet",
  },
  {
    id: "brown-sugar",
    name: "Brown sugar, packed",
    gramsPerCup: 213,
    group: "Sugar and sweet",
  },
  {
    id: "icing-sugar",
    name: "Icing sugar",
    gramsPerCup: 113,
    group: "Sugar and sweet",
  },
  {
    id: "honey",
    name: "Honey",
    gramsPerCup: liquid(1.42),
    group: "Sugar and sweet",
  },
  {
    id: "chocolate-chips",
    name: "Chocolate chips",
    gramsPerCup: 170,
    group: "Sugar and sweet",
  },
  { id: "butter", name: "Butter", gramsPerCup: 226, group: "Fat" },
  { id: "oil", name: "Vegetable oil", gramsPerCup: liquid(0.92), group: "Fat" },
  { id: "water", name: "Water", gramsPerCup: liquid(1), group: "Liquid" },
  { id: "milk", name: "Milk", gramsPerCup: liquid(1.03), group: "Liquid" },
  {
    id: "yogurt",
    name: "Yogurt (dahi)",
    gramsPerCup: liquid(1.03),
    group: "Liquid",
  },
  { id: "rice", name: "Rice, uncooked", gramsPerCup: 198, group: "Other" },
  { id: "oats", name: "Rolled oats", gramsPerCup: 113, group: "Other" },
  { id: "cocoa", name: "Cocoa powder", gramsPerCup: 84, group: "Other" },
  {
    id: "coconut",
    name: "Desiccated coconut",
    gramsPerCup: 85,
    group: "Other",
  },
  { id: "walnuts", name: "Walnuts, chopped", gramsPerCup: 113, group: "Other" },
  { id: "raisins", name: "Raisins", gramsPerCup: 149, group: "Other" },
  { id: "salt", name: "Table salt", gramsPerCup: 288, group: "Other" },
];

export const CUSTOM_INGREDIENT = "custom";

export type CupSize = "us" | "metric";

/** Millilitres in each measure of a cup set. */
export const CUP_SETS: Readonly<
  Record<CupSize, { cup: number; tablespoon: number; teaspoon: number }>
> = {
  us: { cup: US_CUP, tablespoon: US_CUP / 16, teaspoon: US_CUP / 48 },
  metric: { cup: 250, tablespoon: 15, teaspoon: 5 },
};

/** Lists cooking measures for an ingredient that weighs this much per US cup. Base unit: gram. */
export const cookingUnits = (
  gramsPerUsCup: number,
  cupSize: CupSize,
): readonly Unit[] => {
  const density = gramsPerUsCup / US_CUP;
  const set = CUP_SETS[cupSize];
  const volume = "By volume";
  const weight = "By weight";
  return [
    {
      id: "cup",
      name: "Cup",
      plural: "Cups",
      symbol: "cup",
      aliases: ["c"],
      factor: set.cup * density,
      system: volume,
    },
    {
      id: "tbsp",
      name: "Tablespoon",
      plural: "Tablespoons",
      symbol: "tbsp",
      aliases: ["tbs", "tbsps"],
      factor: set.tablespoon * density,
      system: volume,
    },
    {
      id: "tsp",
      name: "Teaspoon",
      plural: "Teaspoons",
      symbol: "tsp",
      aliases: ["tsps"],
      factor: set.teaspoon * density,
      system: volume,
    },
    {
      id: "ml",
      name: "Millilitre",
      plural: "Millilitres",
      symbol: "ml",
      aliases: ["milliliter", "milliliters"],
      exactAliases: ["mL"],
      factor: density,
      system: volume,
    },
    {
      id: "floz",
      name: "US fluid ounce",
      plural: "US fluid ounces",
      symbol: "fl oz",
      factor: (US_CUP / 8) * density,
      system: volume,
    },
    {
      id: "g",
      name: "Gram",
      plural: "Grams",
      symbol: "g",
      aliases: ["gm", "gms"],
      factor: 1,
      system: weight,
    },
    {
      id: "kg",
      name: "Kilogram",
      plural: "Kilograms",
      symbol: "kg",
      aliases: ["kgs"],
      factor: 1000,
      system: weight,
    },
    {
      id: "oz",
      name: "Ounce",
      plural: "Ounces",
      symbol: "oz",
      factor: 28.349523125,
      system: weight,
    },
    {
      id: "lb",
      name: "Pound",
      plural: "Pounds",
      symbol: "lb",
      aliases: ["lbs"],
      factor: 453.59237,
      system: weight,
    },
  ];
};

const CUP_MARKS = [
  [3 / 4, "3/4"],
  [2 / 3, "2/3"],
  [1 / 2, "1/2"],
  [1 / 3, "1/3"],
  [1 / 4, "1/4"],
] as const;
const QUARTERS = ["", "1/4", "1/2", "3/4"];

/** Writes a volume with the cups and spoons in a drawer, to the nearest quarter teaspoon, or an eighth for less than that. */
export const withCupsAndSpoons = (ml: number, cupSize: CupSize): string => {
  const set = CUP_SETS[cupSize];
  const pinch = set.teaspoon / 4;
  if (ml < pinch / 4) return "a pinch";
  if (ml < pinch * 0.75) return "1/8 tsp";
  let left = Math.round(ml / pinch);
  /** Takes as many whole quarter teaspoons as a measure holds. */
  const size = (measure: number) => Math.round(measure / pinch);

  const cups = Math.floor(left / size(set.cup));
  left -= cups * size(set.cup);
  const mark = CUP_MARKS.find(([share]) => left >= size(set.cup * share));
  if (mark) left -= size(set.cup * mark[0]);
  const spoons = Math.floor(left / size(set.tablespoon));
  left -= spoons * size(set.tablespoon);
  const cupText = [cups ? formatQuantity(cups) : "", mark?.[1]]
    .filter(Boolean)
    .join(" ");
  const teaText = [Math.floor(left / 4) || "", QUARTERS[left % 4]]
    .filter(Boolean)
    .join(" ");
  return [
    cupText && `${cupText} cup`,
    spoons && `${spoons} tbsp`,
    teaText && `${teaText} tsp`,
  ]
    .filter(Boolean)
    .join(" + ");
};

/** Shows the amount in the cups and spoons people own. */
export const cookingExtras = (
  grams: number,
  gramsPerUsCup: number,
  cupSize: CupSize,
): ValueItem[] =>
  grams > 0
    ? [
        {
          label: "With cups and spoons",
          value: withCupsAndSpoons((grams / gramsPerUsCup) * US_CUP, cupSize),
        },
      ]
    : [];
