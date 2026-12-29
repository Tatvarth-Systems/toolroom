// Women's sizes: the international and body measurement charts of Next (UK retailer), whose US, French
// and German numbers agree with White Stuff's. The German, French and Italian numbers also follow the
// usual rule of half the bust less 6, 4 and 0. Japan: bust sizes of JIS L 4005. Men's jackets: chest in
// inches, and half the chest in centimetres in Europe. All checked on 29 December 2026.

export type WomenSize = {
  uk: number;
  us: number;
  de: number;
  fr: number;
  it: number;
  jp: number;
  letter: string;
  /** Body measurements in centimetres. */
  bust: number;
  waist: number;
  hips: number;
};

/** UK size, letter, Japanese number, then bust, waist and hips in centimetres. */
const WOMEN_ROWS = [
  [4, "XXS", 5, 76, 62.5, 83.5],
  [6, "XS", 7, 80, 65, 87.5],
  [8, "S", 9, 84, 67.5, 91.5],
  [10, "S", 11, 86.5, 71, 95],
  [12, "M", 13, 90, 74, 99],
  [14, "M", 15, 94, 79, 105.5],
  [16, "L", 19, 99, 84, 110.5],
  [18, "L", 21, 104, 91.5, 117],
  [20, "XL", 23, 109, 99, 123],
  [22, "XL", 25, 114, 103, 127],
  [24, "XXL", 31, 123, 109, 131],
] as const;

export const WOMEN: readonly WomenSize[] = WOMEN_ROWS.map(
  ([uk, letter, jp, bust, waist, hips]) => ({
    uk,
    us: uk - 4,
    de: uk + 26,
    fr: uk + 28,
    it: uk + 32,
    jp,
    letter,
    bust,
    waist,
    hips,
  }),
);

export const WOMEN_SYSTEMS = [
  { id: "us", name: "US and Canada" },
  { id: "uk", name: "UK, Australia and New Zealand" },
  { id: "fr", name: "France, Spain and most shops' “EU”" },
  { id: "de", name: "Germany, Netherlands and Scandinavia" },
  { id: "it", name: "Italy" },
  { id: "jp", name: "Japan" },
] as const;

export type WomenSystem = (typeof WOMEN_SYSTEMS)[number]["id"];

export const CM_PER_INCH = 2.54;

/** Writes a length to the nearest half, in centimetres and inches. */
export const bothUnits = (cm: number): string => {
  const inches = Math.round((cm / CM_PER_INCH) * 2) / 2;
  return `${Math.round(cm * 2) / 2} cm (${inches} in)`;
};

/** Finds the row whose measurement is closest; a tie goes to the larger size. */
const closest = <T>(rows: readonly T[], read: (row: T) => number, cm: number) =>
  rows.reduce((best, row) =>
    Math.abs(read(row) - cm) <= Math.abs(read(best) - cm) ? row : best,
  );

/** True when a measurement is more than one step outside the rows. */
const outside = <T>(
  rows: readonly T[],
  read: (row: T) => number,
  cm: number,
  step: number,
): boolean =>
  cm < read(rows[0]) - step || cm > read(rows[rows.length - 1]) + step;

export type BodyPart = "bust" | "waist" | "hips";

/** Finds a woman's size for each measurement given, and the largest of them to buy. */
export const womenByBody = (
  body: Partial<Record<BodyPart, number>>,
):
  | { size: WomenSize; parts: { part: BodyPart; size: WomenSize }[] }
  | "outside"
  | undefined => {
  const given = (["bust", "waist", "hips"] as const).flatMap((part) =>
    body[part] === undefined ? [] : [{ part, cm: body[part] }],
  );
  if (!given.length) return undefined;
  if (given.some(({ part, cm }) => outside(WOMEN, (row) => row[part], cm, 5)))
    return "outside";
  const parts = given.map(({ part, cm }) => ({
    part,
    size: closest(WOMEN, (row) => row[part], cm),
  }));
  return {
    parts,
    size: parts.reduce((a, b) => (b.size.uk > a.size.uk ? b : a)).size,
  };
};

export type MenGarment = "jacket" | "trousers" | "shirt";

/** A man's size: inches in the US and UK, and the number printed in Europe. */
export type MenSize = {
  inches: number;
  eu: number;
  /** Body measurement in centimetres. */
  cm: number;
  letter?: string;
};

/** Letter size for a chest in inches, as printed on T-shirts and casual shirts. */
export const chestLetter = (inches: number): string =>
  (
    [
      [35, "XS"],
      [38, "S"],
      [41, "M"],
      [44, "L"],
      [47, "XL"],
      [50, "2XL"],
    ] as const
  ).find(([most]) => inches <= most)?.[1] ?? "3XL";

/** Lists numbers from low to high in even steps. */
const steps = (low: number, high: number, step: number): number[] =>
  Array.from(
    { length: Math.round((high - low) / step) + 1 },
    (_, index) => low + index * step,
  );

export const MEN: Readonly<Record<MenGarment, readonly MenSize[]>> = {
  jacket: steps(34, 52, 2).map((inches) => ({
    inches,
    eu: inches + 10,
    cm: inches * CM_PER_INCH,
    letter: chestLetter(inches),
  })),
  trousers: steps(28, 44, 2).map((inches) => ({
    inches,
    eu: inches + 16,
    cm: inches * CM_PER_INCH,
  })),
  shirt: steps(14, 18, 0.5).map((inches) => ({
    inches,
    eu: Math.round(inches * CM_PER_INCH),
    cm: inches * CM_PER_INCH,
  })),
};

/** Finds a man's size from a chest, waist or neck measurement in centimetres. */
export const menByBody = (
  garment: MenGarment,
  cm: number,
): MenSize | undefined => {
  const step = garment === "shirt" ? 1.27 : 5.08;
  return outside(MEN[garment], (row) => row.cm, cm, step)
    ? undefined
    : closest(MEN[garment], (row) => row.cm, cm);
};
