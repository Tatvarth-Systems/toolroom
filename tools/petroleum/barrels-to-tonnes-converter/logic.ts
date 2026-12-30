import { BARREL } from "../_kit/volume-correction";

/**
 * KL in a tonne, from the conversion table in PPAC's Snapshot of India's Oil and Gas data (February
 * 2023), read on 2026-12-30.
 */
export const PRODUCTS = [
  { value: "crude", label: "Crude oil", kl: 1.17 },
  { value: "petrol", label: "Petrol (MS)", kl: 1.411 },
  { value: "diesel", label: "Diesel (HSD)", kl: 1.21 },
  { value: "atf", label: "Jet fuel (ATF)", kl: 1.288 },
  { value: "kerosene", label: "Kerosene (SKO)", kl: 1.285 },
  { value: "lpg", label: "LPG, liquid", kl: 1.844 },
  { value: "ldo", label: "Light diesel oil (LDO)", kl: 1.172 },
  { value: "fo", label: "Furnace oil (FO)", kl: 1.0424 },
] as const;

/** Units, and their size in m³ or in tonnes. */
export const UNITS = [
  { value: "bbl", label: "Barrels", volume: BARREL / 1000 },
  { value: "kl", label: "Kilolitres (KL, m³)", volume: 1 },
  { value: "litre", label: "Litres", volume: 0.001 },
  { value: "gal", label: "US gallons", volume: BARREL / 42_000 },
  { value: "t", label: "Tonnes (MT)", mass: 1 },
  { value: "kg", label: "Kilograms", mass: 0.001 },
  { value: "lt", label: "Long tons", mass: 1.0160469088 },
] as const;

export type UnitName = (typeof UNITS)[number]["value"];

/** Turns an amount into every unit, for a density in kg/m³. */
export const convertAll = (
  amount: number,
  unit: UnitName,
  density: number,
): Record<UnitName, number> => {
  const from = UNITS.find(({ value }) => value === unit)!;
  const volume =
    "volume" in from
      ? amount * from.volume
      : (amount * from.mass * 1000) / density;
  const mass = (volume * density) / 1000;
  return Object.fromEntries(
    UNITS.map((to) => [
      to.value,
      "volume" in to ? volume / to.volume : mass / to.mass,
    ]),
  ) as Record<UnitName, number>;
};

/** Turns barrels a day into million tonnes a year. */
export const yearlyTonnes = (barrels: number, density: number): number =>
  (convertAll(barrels, "bbl", density).t * 365) / 1e6;
