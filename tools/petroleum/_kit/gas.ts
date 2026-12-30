/** Standard conditions of the gas trade in India and by ISO 13443: 15 °C and 1.01325 bar. */
export const STANDARD = { bar: 1.01325, kelvin: 288.15 } as const;

/** Turns gauge pressure into absolute pressure, in bar. */
export const absolute = (gauge: number): number => gauge + STANDARD.bar;

/** Molar mass of air in g/mol. */
const AIR = 28.9647;

/**
 * Returns the compressibility factor Z of sweet natural gas from its gravity (air = 1). Pseudo-critical
 * values are Standing's for dry gas, and Z follows Dranchuk and Abou-Kassem's fit of the
 * Standing-Katz chart. Undefined where the fit doesn't hold.
 */
export const gasZ = (
  bar: number,
  celsius: number,
  gravity: number,
): number | undefined => {
  const criticalKelvin = (168 + 325 * gravity - 12.5 * gravity ** 2) / 1.8;
  const criticalBar = (677 + 15 * gravity - 37.5 * gravity ** 2) * 0.0689475729;
  const t = (celsius + 273.15) / criticalKelvin;
  const p = bar / criticalBar;
  if (t < 1.05 || t > 3 || p > 15) return undefined;
  const a =
    0.3265 - 1.07 / t - 0.5339 / t ** 3 + 0.01569 / t ** 4 - 0.05165 / t ** 5;
  const b = 0.5475 - 0.7361 / t + 0.1844 / t ** 2;
  const c = 0.1056 * (-0.7361 / t + 0.1844 / t ** 2);
  /** Returns the difference between the assumed Z and the one that follows from it. */
  const miss = (z: number): number => {
    const r = (0.27 * p) / (z * t);
    return (
      1 +
      a * r +
      b * r ** 2 -
      c * r ** 5 +
      ((0.6134 * (1 + 0.721 * r ** 2) * r ** 2) / t ** 3) *
        Math.exp(-0.721 * r ** 2) -
      z
    );
  };
  // Starting from 1 and following the gas branch down; halving steps can't run away.
  let [low, high] = [0.2, 2.5];
  if (miss(low) * miss(high) > 0) return undefined;
  for (let step = 0; step < 60; step += 1) {
    const middle = (low + high) / 2;
    if (miss(low) * miss(middle) <= 0) high = middle;
    else low = middle;
  }
  return (low + high) / 2;
};

/** Returns the standard volume in m³ that a space in m³ holds at an absolute pressure. */
export const standardVolume = (
  space: number,
  bar: number,
  celsius: number,
  z: number,
): number =>
  (space * (bar / STANDARD.bar) * (STANDARD.kelvin / (celsius + 273.15))) / z;

/** Returns the density of a gas in kg per standard m³. */
export const standardDensity = (gravity: number): number =>
  ((gravity * AIR) / 1000) *
  ((STANDARD.bar * 1e5) / (8.314462618 * STANDARD.kelvin));
