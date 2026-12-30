import { CUBIC_FEET_PER_CBM, wholeFit } from "../_shipping/units";

/** One kind of carton: outer size in centimeters and gross weight in kilograms. */
export type Carton = {
  length: number;
  width: number;
  height: number;
  weight: number;
  count: number;
};

export type Container = {
  name: string;
  /** Inside, in centimeters. */
  length: number;
  width: number;
  height: number;
  /** Capacity in cubic meters, and the most kilograms it may carry. */
  cbm: number;
  payload: number;
};

/** Typical dry containers, from the figures DSV publishes (checked 29 December 2026); each one built differs a little. */
export const CONTAINERS: readonly Container[] = [
  {
    name: "20 ft",
    length: 590,
    width: 235,
    height: 239,
    cbm: 33.2,
    payload: 25_000,
  },
  {
    name: "40 ft",
    length: 1203,
    width: 235,
    height: 239,
    cbm: 67.7,
    payload: 27_600,
  },
  {
    name: "40 ft high cube",
    length: 1203,
    width: 235,
    height: 270,
    cbm: 76.4,
    payload: 28_560,
  },
  {
    name: "45 ft high cube",
    length: 1356,
    width: 235,
    height: 270,
    cbm: 86,
    payload: 27_860,
  },
];

/** Common pallets, in centimeters. */
export const PALLETS = [
  { name: "US, 48 × 40 in", length: 121.92, width: 101.6 },
  { name: "Euro, 120 × 80 cm", length: 120, width: 80 },
  { name: "Industrial, 120 × 100 cm", length: 120, width: 100 },
] as const;

/** Share of a container that mixed cartons usually fill; the rest is gaps. */
export const USABLE = 0.85;

/** Kilograms that one cubic meter counts as in air freight, from the divisor 6,000. */
export const AIR_KG_PER_CBM = 1_000_000 / 6000;

/** Adds up a shipment, with the units that sea and air freight are charged by. */
export const totalShipment = (cartons: readonly Carton[]) => {
  const cbm = cartons.reduce(
    (sum, { length, width, height, count }) =>
      sum + (length * width * height * count) / 1_000_000,
    0,
  );
  const weight = cartons.reduce(
    (sum, carton) => sum + carton.weight * carton.count,
    0,
  );
  return {
    cbm,
    cubicFeet: cbm * CUBIC_FEET_PER_CBM,
    weight,
    count: cartons.reduce((sum, { count }) => sum + count, 0),
    /** Freight tons of a shared container: cubic meters or metric tons, whichever is more. */
    seaTons: Math.max(cbm, weight / 1000),
    airWeight: Math.max(weight, cbm * AIR_KG_PER_CBM),
    airByVolume: cbm * AIR_KG_PER_CBM > weight,
  };
};

/**
 * Counts the boxes that fit on a floor in two blocks, the second one turned by 90 degrees. That is how
 * most pallets are stacked, and it often beats one block. A cleverer pattern can sometimes fit one more.
 */
export const fitOnFloor = (
  length: number,
  width: number,
  a: number,
  b: number,
): number => {
  let best = 0;
  for (const [x, y] of [
    [a, b],
    [b, a],
  ]) {
    const across = wholeFit(width, y);
    for (let columns = wholeFit(length, x); columns >= 0; columns--) {
      const rest = length - columns * x;
      best = Math.max(
        best,
        columns * across + wholeFit(rest, y) * wholeFit(width, x),
      );
    }
    const along = wholeFit(length, x);
    for (let rows = wholeFit(width, y); rows >= 0; rows--) {
      const rest = width - rows * y;
      best = Math.max(
        best,
        rows * along + wholeFit(rest, x) * wholeFit(length, y),
      );
    }
  }
  return best;
};

/** Counts equal cartons that fit in a space, in layers; tipped on a side only when that is allowed. */
export const fitInSpace = (
  space: { length: number; width: number; height: number; payload?: number },
  carton: Carton,
  tip: boolean,
): { count: number; layers: number; byWeight: boolean } => {
  const { length: l, width: w, height: h } = carton;
  const ways = [
    [l, w, h],
    ...(tip
      ? [
          [l, h, w],
          [w, h, l],
        ]
      : []),
  ];
  let count = 0;
  let layers = 0;
  for (const [a, b, up] of ways) {
    const levels = wholeFit(space.height, up);
    const fits = levels * fitOnFloor(space.length, space.width, a, b);
    if (fits > count) {
      count = fits;
      layers = levels;
    }
  }
  const allowed =
    space.payload !== undefined && carton.weight > 0
      ? wholeFit(space.payload, carton.weight)
      : Infinity;
  return { count: Math.min(count, allowed), layers, byWeight: allowed < count };
};

/** Finds how many containers of one size a mixed shipment needs, by usable volume and by weight. */
export const containersFor = (
  container: Container,
  { cbm, weight }: { cbm: number; weight: number },
): number =>
  Math.max(
    1,
    Math.ceil(cbm / (container.cbm * USABLE) - 1e-9),
    Math.ceil(weight / container.payload - 1e-9),
  );
