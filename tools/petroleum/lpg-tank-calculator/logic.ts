/**
 * Densities of saturated liquid propane and n-butane in kg/m³ by temperature in °C, fitted to
 * CoolProp's reference equations between -10 and 60 °C, within 0.03 kg/m³.
 */
const PROPANE = [
  528.6080154746, -1.3530845076, -0.003515513513, -2.1505842e-6, -4.869574e-7,
];
const BUTANE = [
  600.7320511519, -1.075802006754, -0.001429252509, -5.7063208e-6,
  -5.0815824e-8,
];

/** What the page accepts. */
export const LIMITS = {
  least: 505,
  most: 584,
  coldest: -10,
  hottest: 60,
} as const;

/** Works out a polynomial. */
const polynomial = (parts: readonly number[], t: number): number =>
  parts.reduceRight((sum, part) => sum * t + part, 0);

/** Finds the share of propane in the volume at 15°C that gives a density. */
export const propaneShare = (at15: number): number => {
  const [propane, butane] = [polynomial(PROPANE, 15), polynomial(BUTANE, 15)];
  return Math.min(1, Math.max(0, (butane - at15) / (butane - propane)));
};

/** Returns the density of the liquid in kg/m³ at a temperature, from the one at 15°C. */
export const densityAt = (at15: number, celsius: number): number => {
  const share = propaneShare(at15);
  /** Volume at the temperature of what filled 1 m³ at 15°C. */
  const volume =
    (share * polynomial(PROPANE, 15)) / polynomial(PROPANE, celsius) +
    ((1 - share) * polynomial(BUTANE, 15)) / polynomial(BUTANE, celsius);
  return at15 / volume;
};

/** Returns the density of the vapour in kg/m³ at a gauge pressure in bar. */
export const vapourDensity = (
  at15: number,
  celsius: number,
  gauge: number,
): number => {
  const share = propaneShare(at15);
  const pressure = gauge + 1.01325;
  const molar = share * 44.0956 + (1 - share) * 58.1222;
  // Both vapours are denser than an ideal gas, by about this much for each bar.
  const z = 1 - (share * 0.018 + (1 - share) * 0.03) * pressure;
  return (
    (pressure * 1e5 * molar) /
    1000 /
    (Math.max(z, 0.6) * 8.314462618 * (celsius + 273.15))
  );
};

/**
 * Largest filling densities of above-ground tanks in percent of the weight of water, by relative
 * density at 15.5°C: IS 6044 (Part 2):2001, annex B, read on 2026-12-30. Each line holds up to the
 * density given.
 */
const FILLING = [
  [503, 41],
  [510, 42],
  [519, 43],
  [527, 44],
  [536, 45],
  [544, 46],
  [552, 47],
  [560, 48],
  [568, 49],
  [576, 50],
  [584, 51],
] as const;

/** Returns the most that an above-ground tank may hold, in percent of the weight of water. */
export const fillingDensity = (at15: number): number => {
  const index = FILLING.findIndex(([most]) => Math.round(at15) <= most);
  return FILLING[index === -1 ? FILLING.length - 1 : index][1];
};

/** Works out what is in the tank and what it may hold. Capacity in litres, masses in kg. */
export const tankOf = ({
  capacity,
  percent,
  at15,
  celsius,
  gauge,
}: {
  capacity: number;
  /** Share of the volume that the liquid fills, in percent. */
  percent: number;
  at15: number;
  celsius: number;
  gauge: number;
}) => {
  const density = densityAt(at15, celsius);
  const litres = (capacity * percent) / 100;
  const liquid = (litres * density) / 1000;
  const vapour =
    ((capacity - litres) * vapourDensity(at15, celsius, gauge)) / 1000;
  // Water weighs 0.9991 kg a litre at 15°C.
  const most = (capacity * 0.9991 * fillingDensity(at15)) / 100;
  /** Finds how full the tank is with a mass of liquid at a temperature, in percent. */
  const level = (mass: number, at: number): number =>
    ((mass * 1000) / densityAt(at15, at) / capacity) * 100;
  return {
    density,
    litres,
    liquid,
    vapour,
    total: liquid + vapour,
    most,
    mostPercent: level(most, celsius),
    hotPercent: level(liquid, 55),
  };
};
