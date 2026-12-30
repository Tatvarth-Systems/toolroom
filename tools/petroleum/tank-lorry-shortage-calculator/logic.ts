import { volumeFactor, type FuelTable } from "../_kit/volume-correction";

/**
 * Splits a difference between loading and delivery into what the temperature explains and what it
 * doesn't. Volumes are in litres; a shortage is positive.
 */
export const splitShortage = (
  {
    loaded,
    loadedAt,
    received,
    receivedAt,
  }: {
    loaded: number;
    loadedAt: number;
    received: number;
    receivedAt: number;
  },
  at15: number,
  table: FuelTable,
) => {
  const [first, second] = [loadedAt, receivedAt].map((celsius) =>
    volumeFactor(at15, celsius, table),
  );
  const expected = (loaded * first) / second;
  return {
    first,
    second,
    /** Litres that the same product fills at the temperature of delivery. */
    expected,
    shortage: loaded - received,
    byTemperature: loaded - expected,
    real: expected - received,
    /** Litres for each °C of cooling, near these temperatures. */
    perDegree:
      loaded -
      (loaded * volumeFactor(at15, loadedAt, table)) /
        volumeFactor(at15, loadedAt - 1, table),
  };
};
