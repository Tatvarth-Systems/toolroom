import {
  CUP_SETS,
  INGREDIENTS,
  withCupsAndSpoons,
  type CupSize,
} from "../cooking-converter/logic";

export type RecipeUnits = "same" | "metric" | "us";

const OUNCE = 28.349523125;
const POUND = 453.59237;
const US_CUP = CUP_SETS.us.cup;

type RecipeUnit = {
  id: string;
  kind: "volume" | "weight";
  system: "metric" | "us";
  names: readonly string[];
  /** Millilitres or grams in one; spoons and cups follow the chosen cup size instead. */
  size: number;
};

const UNITS: readonly RecipeUnit[] = [
  {
    id: "teaspoon",
    kind: "volume",
    system: "us",
    names: ["teaspoons", "teaspoon", "tsps", "tsp"],
    size: 5,
  },
  {
    id: "tablespoon",
    kind: "volume",
    system: "us",
    names: ["tablespoons", "tablespoon", "tbsps", "tbsp", "tbs"],
    size: 15,
  },
  {
    id: "cup",
    kind: "volume",
    system: "us",
    names: ["cups", "cup"],
    size: US_CUP,
  },
  {
    id: "fluid-ounce",
    kind: "volume",
    system: "us",
    names: ["fluid ounces", "fluid ounce", "fl oz", "fl. oz"],
    size: US_CUP / 8,
  },
  {
    id: "pint",
    kind: "volume",
    system: "us",
    names: ["pints", "pint"],
    size: US_CUP * 2,
  },
  {
    id: "quart",
    kind: "volume",
    system: "us",
    names: ["quarts", "quart", "qt"],
    size: US_CUP * 4,
  },
  {
    id: "millilitre",
    kind: "volume",
    system: "metric",
    names: ["millilitres", "millilitre", "milliliters", "milliliter", "ml"],
    size: 1,
  },
  {
    id: "litre",
    kind: "volume",
    system: "metric",
    names: ["litres", "litre", "liters", "liter", "l"],
    size: 1000,
  },
  {
    id: "gram",
    kind: "weight",
    system: "metric",
    names: ["grams", "gram", "gms", "gm", "g"],
    size: 1,
  },
  {
    id: "kilogram",
    kind: "weight",
    system: "metric",
    names: ["kilograms", "kilogram", "kgs", "kg"],
    size: 1000,
  },
  {
    id: "ounce",
    kind: "weight",
    system: "us",
    names: ["ounces", "ounce", "oz"],
    size: OUNCE,
  },
  {
    id: "pound",
    kind: "weight",
    system: "us",
    names: ["pounds", "pound", "lbs", "lb"],
    size: POUND,
  },
  {
    id: "stick",
    kind: "weight",
    system: "us",
    names: ["sticks", "stick"],
    size: POUND / 4,
  },
];

const FRACTION_MARKS: Readonly<Record<string, number>> = {
  "¼": 1 / 4,
  "½": 1 / 2,
  "¾": 3 / 4,
  "⅓": 1 / 3,
  "⅔": 2 / 3,
  "⅛": 1 / 8,
  "⅜": 3 / 8,
  "⅝": 5 / 8,
  "⅞": 7 / 8,
};

const MARKS = Object.keys(FRACTION_MARKS).join("");
const AMOUNT = `(?:\\d+-?\\s*[${MARKS}]|\\d+-\\d+\\s*[/⁄]\\s*\\d+|[${MARKS}]|\\d+\\s+\\d+\\s*[/⁄]\\s*\\d+|\\d+\\s*[/⁄]\\s*\\d+|\\d{1,3}(?:,\\d{3})+(?!\\d)|\\d+[.,]\\d+|\\d+)`;
const UNIT_NAMES = UNITS.flatMap(({ names }) => names)
  .sort((a, b) => b.length - a.length)
  .map((name) => name.replaceAll(".", "\\."))
  .join("|");
const LINE = new RegExp(
  `^(\\s*(?:[-*•]\\s+)?)(${AMOUNT})(?:\\s*(?:-|–|—|to)\\s*(${AMOUNT}))?(?:\\s*(${UNIT_NAMES})(?![\\p{L}])\\.?)?\\s*(.*)$`,
  "iu",
);
/** An amount with its unit, and maybe a smaller one after it, as in "1 lb 2 oz". */
const MEASURED = `(${AMOUNT})\\s*(${UNIT_NAMES})(?![\\p{L}])\\.?(?:\\s*(${AMOUNT})\\s*(${UNIT_NAMES})(?![\\p{L}])\\.?)?`;
/** A second amount in brackets, as in "1 cup (120 g) flour". */
const BRACKET = new RegExp(`^\\((?:about\\s+)?${MEASURED}\\)\\s*`, "iu");
/** The same amount in other units after a slash, as in "500 g/1 lb 2 oz flour". */
const SLASH = new RegExp(`^/\\s*${MEASURED}\\s*`, "iu");
/** An amount to add to the first, as in "1 cup + 2 tbsp flour". */
const PLUS = new RegExp(
  `^(\\+|plus\\b|and\\b|&)?\\s*(${AMOUNT})\\s*(${UNIT_NAMES})(?![\\p{L}])\\.?\\s*`,
  "iu",
);
/** A tin's size, as in "9x13 inch pan" or "8-inch tin", which must not grow with the recipe. */
const TIN =
  /^(?:[x×]\s*[\d.]+\s*(?:-?\s*(?:inch|in\b|cm\b|["″”])|(?:pan|tin|dish|tray)\b)|-?\s*(?:inch|in\b|cm\b|["″”]).*\b(?:pan|tin|dish|tray|skillet)\b)/i;

/** Reads "1 1/2", "1-1/2", "1½", "0.5", "0,5" or "1,000". */
export const readAmount = (text: string): number => {
  const mark = [...text].find((letter) => letter in FRACTION_MARKS);
  if (mark)
    return (
      Number(text.replace(mark, "").replace("-", "") || 0) +
      FRACTION_MARKS[mark]
    );
  const fraction = /^(?:(\d+)[\s-]+)?(\d+)\s*[/⁄]\s*(\d+)$/.exec(text);
  if (fraction)
    return (
      Number(fraction[1] ?? 0) +
      (Number(fraction[3]) ? Number(fraction[2]) / Number(fraction[3]) : 0)
    );
  return /^\d{1,3}(?:,\d{3})+$/.test(text)
    ? Number(text.replaceAll(",", ""))
    : Number(text.replace(",", "."));
};

/** Finds a unit by any of its names. */
const unitNamed = (name: string | undefined): RecipeUnit | undefined =>
  name
    ? UNITS.find(({ names }) => names.includes(name.toLowerCase()))
    : undefined;

/** Words that name an ingredient whose weight per cup is known. The first match wins. */
const INGREDIENT_WORDS: readonly (readonly [RegExp, string | undefined])[] = [
  // Things that share a word with a known ingredient but weigh something else.
  [
    /\b(peanut|almond|nut|cocoa|apple) butter|butter ?(milk|beans?|nut)|(coconut|condensed|evaporated|powdered) milk|milk powder|rice (vinegar|wine|noodles?|flour|paper|krispies)|(coconut|rye|rice|oat|spelt) flour|(sea|kosher|flaky) salt|(coconut|palm|vanilla|caster|superfine) sugar|\b(cooked|leftover) (\w+ )?rice|sugar snap|coconut (oil|cream|water)|rose ?water|orange blossom water|water ?(melon|cress|chestnut)/i,
    undefined,
  ],
  [/\balmond (flour|meal)|ground almonds/i, "almond-flour"],
  [/\bbread flour|strong (white )?flour/i, "bread-flour"],
  [/\b(whole ?-?wheat|wholemeal) flour|\batta\b/i, "wheat-flour"],
  [/\b(chickpea|gram) flour|\bbesan\b/i, "besan"],
  [/\bcorn ?(flour|starch)/i, "cornflour"],
  [/\bflour\b|\bmaida\b/i, "plain-flour"],
  [/\bsemolina|\bsuji|\brava\b/i, "semolina"],
  [/\bbrown sugar/i, "brown-sugar"],
  [
    /\b(icing|powdered|confectioner.?s.?) sugar|confectioner.?s sugar/i,
    "icing-sugar",
  ],
  [/\bsugar\b/i, "sugar"],
  [/\bhoney\b/i, "honey"],
  [/\bchocolate chips?/i, "chocolate-chips"],
  [/\bbutter\b/i, "butter"],
  [/\boil\b/i, "oil"],
  [/\bmilk\b/i, "milk"],
  [/\byogh?urt\b/i, "yogurt"],
  [/\bcocoa\b/i, "cocoa"],
  [/\boats\b/i, "oats"],
  [/\brice\b/i, "rice"],
  [/\braisins\b/i, "raisins"],
  [/\bwalnuts\b/i, "walnuts"],
  [/\bdesiccated coconut/i, "coconut"],
  [/\bsalt\b/i, "salt"],
  [/\bwater\b/i, "water"],
];

/** Finds the ingredient named in a line, when its weight per cup is known. */
export const findIngredient = (text: string) => {
  const id = INGREDIENT_WORDS.find(([words]) => words.test(text))?.[1];
  return INGREDIENTS.find((ingredient) => ingredient.id === id);
};

const COUNT_MARKS = [
  [0, ""],
  [1 / 4, "1/4"],
  [1 / 3, "1/3"],
  [1 / 2, "1/2"],
  [2 / 3, "2/3"],
  [3 / 4, "3/4"],
  [1, ""],
] as const;

/** Writes an amount with the nearest kitchen fraction, such as 1 1/2. */
export const withFraction = (value: number): string => {
  const whole = Math.floor(value + 1e-9);
  const rest = value - whole;
  const [size, text] = COUNT_MARKS.reduce((best, mark) =>
    Math.abs(mark[0] - rest) < Math.abs(best[0] - rest) ? mark : best,
  );
  const full = whole + (size === 1 ? 1 : 0);
  // Never let a small amount vanish.
  if (!full && !text) return "1/4";
  return [full || "", text].filter(Boolean).join(" ");
};

/** Rounds grams or millilitres the way a recipe would: halves below 10, ones below 50, then fives. */
const kitchenRound = (value: number): number => {
  const step = value < 10 ? 0.5 : value < 50 ? 1 : 5;
  return Math.max(0.5, Math.round(value / step) * step);
};

/** Writes grams or millilitres, moving to kilograms or litres from 1,000. */
const metricText = (value: number, small: "g" | "ml"): string =>
  value >= 999
    ? `${Math.round(value / 10) / 100} ${small === "g" ? "kg" : "litres"}`
    : `${kitchenRound(value)} ${small}`;

/** Writes a weight in pounds and ounces. */
const ouncesText = (grams: number): string => {
  const ounces = Math.round((grams / OUNCE) * 4) / 4;
  const pounds = Math.floor(ounces / 16);
  const rest = ounces - pounds * 16;
  return [
    pounds && `${pounds} lb`,
    (rest > 0 || !pounds) && `${withFraction(rest || 0.25)} oz`,
  ]
    .filter(Boolean)
    .join(" ");
};

/** Writes a volume with cups and spoons, with "cups" for more than one. */
const spoonText = (ml: number, cups: CupSize): string =>
  withCupsAndSpoons(ml, cups).replace(
    /^([\d/ ]+) cup/,
    (whole, amount: string) => (readAmount(amount) > 1 ? `${whole}s` : whole),
  );

/** Size of one unit in millilitres or grams, with spoons and cups from the chosen set. */
const sizeOf = (unit: RecipeUnit, cups: CupSize): number =>
  unit.id === "cup" || unit.id === "tablespoon" || unit.id === "teaspoon"
    ? CUP_SETS[cups][unit.id]
    : unit.size;

/** Writes a scaled amount in the units asked for. */
const writeAmount = (
  amount: number,
  unit: RecipeUnit | undefined,
  units: RecipeUnits,
  cups: CupSize,
  name: string,
): string => {
  if (!unit) return withFraction(amount);
  const size = amount * sizeOf(unit, cups);
  const known = findIngredient(name);
  const density = known && known.gramsPerCup / US_CUP;
  const dry = known && known.group !== "Liquid" && known.id !== "oil";

  if (unit.kind === "volume") {
    if (units === "metric" && unit.system === "us") {
      // Metric recipes use spoons too, so small amounts stay as they are.
      if (size <= 45) return spoonText(size, "metric");
      return dry && density
        ? metricText(size * density, "g")
        : metricText(size, "ml");
    }
    if (unit.system === "metric")
      return units === "us" ? spoonText(size, cups) : metricText(size, "ml");
    if (unit.id === "fluid-ounce" && units === "same")
      return `${withFraction(amount)} fl oz`;
    if ((unit.id === "pint" || unit.id === "quart") && units === "same")
      return `${withFraction(amount)} ${unit.id}${amount > 1 ? "s" : ""}`;
    return spoonText(size, cups);
  }
  if (unit.system === "us") {
    if (units === "metric") return metricText(size, "g");
    return unit.id === "stick"
      ? `${withFraction(amount)} stick${amount > 1 ? "s" : ""}`
      : ouncesText(size);
  }
  if (units !== "us") return metricText(size, "g");
  return density ? spoonText(size / density, cups) : ouncesText(size);
};

/** Adds a second amount to a first; undefined when the units are of different kinds, such as cups and grams. */
const addUp = (
  first: number,
  unit: RecipeUnit,
  second: number,
  other: RecipeUnit,
  cups: CupSize,
): number | undefined =>
  unit.kind === other.kind
    ? first + (second * sizeOf(other, cups)) / sizeOf(unit, cups)
    : undefined;

export type ScaledLine = {
  text: string;
  /** False when no amount was found, so the line is as it was typed. */
  changed: boolean;
};

/** Scales one ingredient line and changes its units if asked. */
export const scaleLine = (
  line: string,
  factor: number,
  units: RecipeUnits = "same",
  cups: CupSize = "us",
): ScaledLine => {
  const match = LINE.exec(line);
  if (!match) return { text: line, changed: false };
  const [, start, first, last, unitName, tail] = match;
  // "350°F oven" or "20 minutes" is an instruction and must not grow with the recipe.
  if (!unitName && /^(?:°|º|degrees|minutes?\b|mins?\b|hours?\b|%)/i.test(tail))
    return { text: line, changed: false };
  // So is "350 F oven" without the degree sign, and the size of a tin.
  if (
    !unitName &&
    (TIN.test(tail) || (/^[cf]\b/i.test(tail) && readAmount(first) >= 90))
  )
    return { text: line, changed: false };
  let amount = readAmount(first);
  let top = last ? readAmount(last) : undefined;
  let unit = unitNamed(unitName);
  let rest = tail;

  // "1 cup + 2 tbsp" is one amount, and so is "1 lb 2 oz" without a sign.
  let extra = "";
  const plus = unit && top === undefined && PLUS.exec(rest);
  const added = plus ? unitNamed(plus[3]) : undefined;
  if (
    unit &&
    plus &&
    added &&
    (plus[1] || (unit.id === "pound" && added.id === "ounce"))
  ) {
    const more = readAmount(plus[2]);
    const total = addUp(amount, unit, more, added, cups);
    rest = rest.slice(plus[0].length);
    if (total === undefined)
      extra = ` + ${writeAmount(more * factor, added, units, cups, rest)}`;
    else amount = total;
  }

  // "1 cup (120 g) flour" or "500 g/1 lb 2 oz flour": the author's own conversion beats a worked-out one.
  const bracket = unit && BRACKET.exec(rest);
  const twin = bracket || (unit && SLASH.exec(rest));
  if (twin) {
    const other = unitNamed(twin[2]);
    const smaller = unitNamed(twin[4]);
    const value =
      other && smaller
        ? (addUp(
            readAmount(twin[1]),
            other,
            readAmount(twin[3]),
            smaller,
            cups,
          ) ?? readAmount(twin[1]))
        : readAmount(twin[1]);
    rest = rest.slice(twin[0].length);
    if (other && units !== "same" && other.system === units) {
      amount = value;
      top = undefined;
      unit = other;
    } else if (other && units === "same") {
      const text = writeAmount(value * factor, other, "same", cups, rest);
      rest = `${bracket ? `(${text})` : `/ ${text}`} ${rest}`;
    }
  }

  /** Writes one end of the amount. */
  const write = (value: number) =>
    writeAmount(value * factor, unit, units, cups, rest);
  const text =
    top === undefined
      ? `${write(amount)}${extra}`
      : `${write(amount)} to ${write(top)}`;
  const linked = text === "a pinch" && rest ? `${text} of` : text;
  return { text: `${start}${linked} ${rest}`.trimEnd(), changed: true };
};

/** Scales a whole list, leaving headings and blank lines alone. */
export const scaleRecipe = (
  recipe: string,
  factor: number,
  units: RecipeUnits,
  cups: CupSize,
): ScaledLine[] =>
  recipe.split("\n").map((line) => scaleLine(line, factor, units, cups));

export type PanShape = "round" | "square" | "rectangle";
export type Pan = { shape: PanShape; width: number; length: number };

/** Area of a tin's base. */
export const panArea = ({ shape, width, length }: Pan): number =>
  shape === "round"
    ? Math.PI * (width / 2) ** 2
    : width * (shape === "square" ? width : length);

/** Gas mark, Fahrenheit and Celsius as cookbooks print them. */
export const OVEN = [
  { gas: "1/4", f: 225, c: 110 },
  { gas: "1/2", f: 250, c: 120 },
  { gas: "1", f: 275, c: 140 },
  { gas: "2", f: 300, c: 150 },
  { gas: "3", f: 325, c: 160 },
  { gas: "4", f: 350, c: 180 },
  { gas: "5", f: 375, c: 190 },
  { gas: "6", f: 400, c: 200 },
  { gas: "7", f: 425, c: 220 },
  { gas: "8", f: 450, c: 230 },
  { gas: "9", f: 475, c: 240 },
] as const;

export type OvenScale = "f" | "c" | "gas";

/** Finds the oven setting closest to a temperature; undefined when it is off the scale. */
export const ovenSetting = (value: number, scale: "f" | "c") => {
  const best = OVEN.reduce((a, b) =>
    Math.abs(b[scale] - value) < Math.abs(a[scale] - value) ? b : a,
  );
  return Math.abs(best[scale] - value) <= (scale === "f" ? 25 : 14)
    ? best
    : undefined;
};
