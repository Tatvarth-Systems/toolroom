/**
 * Petroleum and Minerals Pipelines (Acquisition of Right of User in Land) Act, 1962: section 10(4) pays
 * ten per cent of the market value on the date of the notification under section 3(1), on top of damage
 * under section 10(1) and (3). Section 11(2) sets six per cent a year on late deposits. Read on
 * 2026-12-30 at Indian Kanoon and in PPAC's scan.
 */
export const USER_PERCENT = 10;
export const LATE_PERCENT = 6;

/** Units in which land is priced, in square metres. */
export const LAND_UNITS = [
  { value: "acre", label: "acre", size: 4046.8564224 },
  { value: "hectare", label: "hectare", size: 10_000 },
  { value: "guntha", label: "guntha", size: 101.17141056 },
  { value: "cent", label: "cent", size: 40.468564224 },
  { value: "metre", label: "square metre", size: 1 },
  { value: "own", label: "bigha or other unit", size: undefined },
] as const;

export type Crop = {
  /** Damaged land in m². */
  area: number;
  /** Yield in quintals for each unit of land. */
  yield: number;
  /** Rupees for a quintal. */
  price: number;
};

export type Claim = {
  /** Land under the right of user in m². */
  area: number;
  /** Market value in rupees for each unit of land, and the size of the unit in m². */
  value: number;
  unit: number;
  percent: number;
  crops: readonly Crop[];
  trees: readonly { count: number; value: number }[];
  other: number;
  /** Share of this person in percent. */
  share: number;
  daysLate: number;
};

/** Works out the compensation for one piece of land, part by part, in rupees. */
export const compensation = ({
  area,
  value,
  unit,
  percent,
  crops,
  trees,
  other,
  share,
  daysLate,
}: Claim) => {
  const market = (area / unit) * value;
  const user = (market * percent) / 100;
  const cropLoss = crops.reduce(
    (sum, crop) => sum + (crop.area / unit) * crop.yield * crop.price,
    0,
  );
  const treeLoss = trees.reduce(
    (sum, tree) => sum + tree.count * tree.value,
    0,
  );
  const total = user + cropLoss + treeLoss + other;
  const own = (total * share) / 100;
  return {
    market,
    user,
    cropLoss,
    treeLoss,
    total,
    own,
    interest: (own * LATE_PERCENT * daysLate) / 36_500,
  };
};
