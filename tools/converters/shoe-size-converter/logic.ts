export type Fit = "women" | "men" | "child";
export type SizeSystem = "eu" | "uk" | "us";
export type ShoeFrom = SizeSystem | "cm" | "in";

// ISO/TS 19407 formulas for foot length in millimetres: EU = 3/20 × L + 2 and UK = 3 × L / 25.4 − 23.
// Children's sizes run on the same line: UK 13.5 is followed by 1, so inside this file a child's
// UK 10 is −3. Checked on 29 December 2026 against the published charts of Nike and Next.

/** How far the US number is above the UK one for the same shoe. */
const US_OFFSET: Readonly<Record<Fit, number>> = {
  women: 2,
  men: 1,
  child: 0.5,
};

/** Smallest and largest UK size on offer, on the continuous scale. */
const UK_RANGE: Readonly<Record<Fit, readonly [number, number]>> = {
  women: [2, 10],
  men: [5, 15],
  child: [-12, 5],
};

const EU_RANGE: Readonly<Record<Fit, readonly [number, number]>> = {
  women: [34, 44],
  men: [38, 50],
  child: [17, 38],
};

/** Shortest and longest foot the size lists cover, in millimetres. */
export const LENGTH_RANGE: Readonly<Record<Fit, readonly [number, number]>> = {
  women: [210, 280],
  men: [235, 322],
  child: [93, 237],
};

/** Foot length in millimetres for a UK size on the continuous scale. */
export const ukLength = (uk: number): number => ((uk + 23) * 25.4) / 3;

/** Foot length in millimetres for an EU size. */
export const euLength = (eu: number): number => ((eu - 2) * 20) / 3;

/** Exact EU size for a foot length in millimetres, before rounding. */
export const exactEu = (length: number): number => (3 * length) / 20 + 2;

/** Exact UK size for a foot length in millimetres, before rounding. */
export const exactUk = (length: number): number => (3 * length) / 25.4 - 23;

/** Writes a UK or US size; children's sizes start again at 1 after 13.5. */
export const sizeLabel = (
  size: number,
  system: SizeSystem,
  fit: Fit,
): string => {
  if (system === "eu" || fit !== "child") return String(size);
  const small = size < 1;
  const number = small ? size + 13 : size;
  if (system === "us") return `${number}${small ? "C" : "Y"}`;
  return `${small ? "Child" : "Junior"} ${number}`;
};

/** Lists the sizes of a system in half steps, for a menu. */
export const sizeList = (fit: Fit, system: SizeSystem): number[] => {
  const [low, high] = system === "eu" ? EU_RANGE[fit] : UK_RANGE[fit];
  const offset = system === "us" ? US_OFFSET[fit] : 0;
  return Array.from(
    { length: (high - low) * 2 + 1 },
    (_, index) => low + index / 2 + offset,
  );
};

export type ShoeSizes = {
  /** Foot length the size is made for, or the one entered, in millimetres. */
  length: number;
  eu: number;
  uk: number;
  us: number;
  /** Women's US number at brands that count 2.5 up from the UK size instead of 2. */
  usSport?: number;
  /** Size in Japan: foot length in centimetres, to the nearest half. */
  japan: number;
};

/**
 * Converts a size or a foot length to every system. EU steps are shorter than UK ones, so the two never
 * line up. Shops pair a UK size with the next whole EU size up, and an EU size with the UK size below.
 */
export const convertShoe = (
  fit: Fit,
  from: ShoeFrom,
  value: number,
): ShoeSizes => {
  const fromLength = from === "cm" || from === "in";
  const typed = from === "cm" ? value * 10 : value * 25.4;
  const uk = fromLength
    ? // A tenth of a size is under a millimetre, so it doesn't push the size up.
      Math.ceil((exactUk(typed) - 0.1) * 2) / 2
    : from === "eu"
      ? Math.floor(exactUk(euLength(value)) * 2 + 1e-6) / 2
      : from === "us"
        ? value - US_OFFSET[fit]
        : value;
  const length = fromLength
    ? typed
    : from === "eu"
      ? euLength(value)
      : ukLength(uk);
  return {
    length,
    eu: from === "eu" ? value : Math.ceil(exactEu(length) - 0.02),
    uk,
    us: uk + US_OFFSET[fit],
    usSport: fit === "women" ? uk + 2.5 : undefined,
    japan: Math.round(length / 5) / 2,
  };
};

/** Builds the size chart for one group, from UK sizes in whole steps. */
export const shoeChart = (fit: Fit, step = 1): ShoeSizes[] => {
  const [low, high] = UK_RANGE[fit];
  return Array.from({ length: Math.floor((high - low) / step) + 1 }, (_, i) =>
    convertShoe(fit, "uk", low + i * step),
  );
};
