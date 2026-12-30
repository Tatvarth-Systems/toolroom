export type FuelTable = "products" | "crude";

/**
 * Fuels to choose from. The limits at 15°C, in kg/m³, are those of the Indian oil companies' Marketing
 * Discipline Guidelines (BPCL's copy, version 7 of 30 November 2022, read on 2026-12-30), after IS 2796,
 * IS 17021, IS 1460 and IS 16531.
 */
export const FUELS: readonly {
  value: string;
  label: string;
  table: FuelTable;
  range?: readonly [number, number];
}[] = [
  {
    value: "petrol",
    label: "Petrol, up to E20",
    table: "products",
    range: [720, 775],
  },
  {
    value: "diesel",
    label: "Diesel, up to B7",
    table: "products",
    range: [810, 845],
  },
  {
    value: "biodiesel",
    label: "Diesel, B8 to B20",
    table: "products",
    range: [820, 860],
  },
  { value: "other", label: "Kerosene, jet or fuel oil", table: "products" },
  { value: "crude", label: "Crude oil", table: "crude" },
];

/** The most that a delivery may differ from its invoice at 15°C, in kg/m³, by the same guidelines. */
export const TOLERANCE = 3;

/** What the 1980 tables cover: density in kg/m³ and temperature in °C. */
export const LIMITS = {
  products: { least: 653, most: 1075 },
  crude: { least: 610.5, most: 1075 },
  coldest: -18,
  hottest: 95,
} as const;

/** Density of water at 60°F, in kg/m³, as ASTM D1298-12b uses it. */
const WATER_60F = 999.016;

/** 60°F in °C. */
const SIXTY_F = 140 / 9;

/** Litres in a US oil barrel. */
const BARREL = 158.987294928;

/**
 * Finds how much a liquid expands for each °C, from its density at 15°C. The constants are those of API
 * Standard 2540 (ASTM D1250-80, Tables 53A, 53B, 54A and 54B) as ABB's Flow-X manual prints them.
 */
export const expansion = (at15: number, table: FuelTable): number => {
  if (table === "crude") return 613.9723 / at15 ** 2;
  if (at15 < 770) return 346.4228 / at15 ** 2 + 0.4388 / at15;
  if (at15 < 778) return 2680.3206 / at15 ** 2 - 0.00336312;
  if (at15 < 839) return 594.5418 / at15 ** 2;
  return 186.9696 / at15 ** 2 + 0.4862 / at15;
};

/** Finds the factor that turns a volume at some temperature into the volume at 15°C. */
export const volumeFactor = (
  at15: number,
  celsius: number,
  table: FuelTable,
): number => {
  const warmer = celsius - 15;
  const alpha = expansion(at15, table);
  return Math.exp(-alpha * warmer * (1 + 0.8 * alpha * warmer));
};

/** Corrects a glass hydrometer made for 15°C, which grows a little in warm fuel (ASTM D1298, equation 5). */
export const glassFactor = (celsius: number): number => {
  const warmer = celsius - 15;
  return 1 - 0.000023 * warmer - 0.00000002 * warmer ** 2;
};

/** Works out the density at 15°C from a density at another temperature, by closing in on it. */
export const densityAt15 = (
  observed: number,
  celsius: number,
  table: FuelTable,
  isGlass = true,
): number => {
  const real = observed * (isGlass ? glassFactor(celsius) : 1);
  let at15 = real;
  for (let round = 0; round < 50; round++)
    at15 = real / volumeFactor(at15, celsius, table);
  return at15;
};

/** Works out what an instrument reads at a temperature, from the density at 15°C. */
export const readingAt = (
  at15: number,
  celsius: number,
  table: FuelTable,
  isGlass = true,
): number =>
  (at15 * volumeFactor(at15, celsius, table)) /
  (isGlass ? glassFactor(celsius) : 1);

/** Turns a density at 15°C into API gravity and relative density at 60°F. */
export const toApi = (
  at15: number,
  table: FuelTable,
): { api: number; relative: number; barrels: number } => {
  const at60 = at15 * volumeFactor(at15, SIXTY_F, table);
  const relative = at60 / WATER_60F;
  return {
    api: 141.5 / relative - 131.5,
    relative,
    barrels: 1_000_000 / at60 / BARREL,
  };
};

/** Turns API gravity at 60°F into relative density. */
export const fromApi = (api: number): number => 141.5 / (api + 131.5);

/** Turns relative density at 60°F into the density at 15°C. */
export const fromRelative = (relative: number, table: FuelTable): number =>
  densityAt15(relative * WATER_60F, SIXTY_F, table, false);

/** Reads a density typed as kg/m³ or as g/mL, such as 745 or 0.745. */
export const toKilograms = (value: number): number =>
  value < 2 ? value * 1000 : value;
