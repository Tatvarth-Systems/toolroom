import type { FuelTable } from "@/tools/petroleum/_kit/volume-correction";

// The equations live with the oil and gas tools, which use them too.
export {
  densityAt15,
  expansion,
  fromApi,
  fromRelative,
  glassFactor,
  LIMITS,
  readingAt,
  toApi,
  volumeFactor,
  type FuelTable,
} from "@/tools/petroleum/_kit/volume-correction";

/**
 * Fuels to choose from. The limits at 15°C, in kg/m³, are those of the Indian oil companies' Marketing
 * Discipline Guidelines 2024 (Indian Oil's copy, version 1 of 24 October 2024, read on 2026-12-30), after
 * IS 2796, IS 17021, IS 1460 and IS 16531.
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

/** Reads a density typed as kg/m³ or as g/mL, such as 745 or 0.745. */
export const toKilograms = (value: number): number =>
  value < 2 ? value * 1000 : value;
