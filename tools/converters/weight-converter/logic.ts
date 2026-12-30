import type { ValueItem } from "@/tools/developer/_kit/value-list";

import { splitUnits, unitById, type Unit } from "../_kit/units";

// The international pound is exactly 0.45359237 kg and holds 7,000 grains, which fixes the ounce,
// stone, tons, troy ounce (480 grains) and tola (180 grains). Base unit: kilogram.
export const WEIGHT_UNITS: readonly Unit[] = [
  {
    id: "ug",
    name: "Microgram",
    plural: "Micrograms",
    symbol: "µg",
    aliases: ["mcg", "ug"],
    factor: 1e-9,
    system: "Metric",
  },
  {
    id: "mg",
    name: "Milligram",
    plural: "Milligrams",
    symbol: "mg",
    factor: 1e-6,
    system: "Metric",
  },
  {
    id: "g",
    name: "Gram",
    plural: "Grams",
    symbol: "g",
    aliases: ["gm", "gms", "grm"],
    factor: 0.001,
    system: "Metric",
  },
  {
    id: "kg",
    name: "Kilogram",
    plural: "Kilograms",
    symbol: "kg",
    aliases: ["kgs", "kilo", "kilos"],
    factor: 1,
    system: "Metric",
    next: "g",
  },
  {
    id: "quintal",
    name: "Quintal",
    plural: "Quintals",
    symbol: "q",
    aliases: ["qtl"],
    factor: 100,
    system: "Metric",
  },
  {
    id: "t",
    name: "Tonne",
    plural: "Tonnes (metric tons)",
    symbol: "t",
    aliases: ["tonnes", "metric ton", "metric tons", "mt"],
    exactAliases: ["Mg"],
    factor: 1000,
    system: "Metric",
  },
  {
    id: "oz",
    name: "Ounce",
    plural: "Ounces",
    symbol: "oz",
    factor: 0.028349523125,
    system: "Imperial and US",
  },
  {
    id: "lb",
    name: "Pound",
    plural: "Pounds",
    symbol: "lb",
    aliases: ["lbs", "#"],
    factor: 0.45359237,
    system: "Imperial and US",
    next: "oz",
  },
  {
    id: "st",
    name: "Stone",
    plural: "Stone",
    symbol: "st",
    aliases: ["stones"],
    factor: 6.35029318,
    system: "Imperial and US",
    next: "lb",
  },
  {
    id: "us-ton",
    name: "US ton",
    plural: "US tons",
    symbol: "US ton",
    aliases: ["short ton", "short tons"],
    factor: 907.18474,
    system: "Imperial and US",
  },
  {
    id: "uk-ton",
    name: "UK ton",
    plural: "UK tons",
    symbol: "UK ton",
    aliases: ["long ton", "long tons"],
    factor: 1016.0469088,
    system: "Imperial and US",
  },
  {
    id: "ct",
    name: "Carat",
    plural: "Carats",
    symbol: "ct",
    factor: 0.0002,
    system: "Gold and gems",
  },
  {
    id: "tola",
    name: "Tola",
    plural: "Tola",
    symbol: "tola",
    aliases: ["tolas"],
    factor: 0.0116638038,
    system: "Gold and gems",
  },
  {
    id: "ozt",
    name: "Troy ounce",
    plural: "Troy ounces",
    symbol: "oz t",
    aliases: ["ozt", "troy oz"],
    factor: 0.0311034768,
    system: "Gold and gems",
  },
];

const OUNCE = unitById(WEIGHT_UNITS, "oz");
const POUND = unitById(WEIGHT_UNITS, "lb");
const STONE = unitById(WEIGHT_UNITS, "st");

/** Weights people read as two units: parcels and babies in pounds and ounces, adults in stone. */
export const weightExtras = (kilograms: number): ValueItem[] => [
  ...(kilograms >= 0.1 && kilograms <= 1000
    ? [
        {
          label: "Pounds and ounces",
          value: splitUnits(kilograms, POUND, OUNCE),
        },
      ]
    : []),
  ...(kilograms >= 20 && kilograms <= 1000
    ? [
        {
          label: "Stone and pounds",
          value: splitUnits(kilograms, STONE, POUND, 1),
        },
      ]
    : []),
];
