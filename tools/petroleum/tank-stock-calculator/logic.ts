import { volumeFactor, type FuelTable } from "../_kit/volume-correction";

/** What air carries of a tonne on a weighbridge, as a drop in density in kg/m³ (ASTM D1250, table 56). */
export const AIR = 1.1;

export type Reading = {
  /** Volume by the calibration chart for the dip, with the water, in KL. */
  total: number;
  water: number;
  celsius: number;
  /** Weight of a floating roof in tonnes, which displaces product. */
  roof: number;
};

/** Works out the stock of one tank: KL as it is, KL at 15°C, and tonnes. */
export const stockOf = (
  { total, water, celsius, roof }: Reading,
  at15: number,
  table: FuelTable,
) => {
  const factor = volumeFactor(at15, celsius, table);
  const displaced = (roof * 1000) / (at15 * factor);
  const observed = total - water - displaced;
  const standard = observed * factor;
  return {
    factor,
    displaced,
    observed,
    standard,
    /** Tonnes in vacuum, and as weighed in air. */
    mass: (standard * at15) / 1000,
    weight: (standard * (at15 - AIR)) / 1000,
  };
};

/** Reads between two lines of a calibration chart. */
export const betweenLines = (
  dip: number,
  below: { dip: number; volume: number },
  above: { dip: number; volume: number },
): number | undefined =>
  above.dip > below.dip && dip >= below.dip && dip <= above.dip
    ? below.volume +
      ((above.volume - below.volume) * (dip - below.dip)) /
        (above.dip - below.dip)
    : undefined;
