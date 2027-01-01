export type Spread = {
  count: number;
  mean: number;
  /** Sample standard deviation; undefined for a single value. */
  deviation?: number;
  /** Relative standard deviation in percent. */
  relative?: number;
};

/** Sums up repeated results: mean, standard deviation and relative standard deviation. */
export const spreadOf = (values: readonly number[]): Spread | undefined => {
  const count = values.length;
  if (!count) return undefined;
  // Equal results are caught here, because their sum can be off by a hair.
  const isEqual = values.every((value) => value === values[0]);
  const mean = isEqual
    ? values[0]
    : values.reduce((sum, value) => sum + value, 0) / count;
  if (count < 2) return { count, mean };
  const deviation = Math.sqrt(
    values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (count - 1),
  );
  return {
    count,
    mean,
    deviation,
    relative: mean ? (deviation / Math.abs(mean)) * 100 : undefined,
  };
};
