import type { ValueItem } from "@/tools/developer/_kit/value-list";

import { formatQuantity, type Unit } from "../_kit/units";

const BTU_PER_HOUR = 1055.05585262 / 3600;

// Base unit: watt. Mechanical horsepower is 550 ft·lbf a second and metric horsepower 75 kgf·m a second;
// a ton of refrigeration is 12,000 BTU an hour. NIST SP 811, Appendix B.8, checked 22 December 2026.
export const POWER_UNITS: readonly Unit[] = [
  {
    id: "w",
    name: "Watt",
    plural: "Watts",
    symbol: "W",
    factor: 1,
    system: "Metric",
  },
  {
    id: "kw",
    name: "Kilowatt",
    plural: "Kilowatts",
    symbol: "kW",
    factor: 1000,
    system: "Metric",
  },
  {
    id: "mw",
    name: "Megawatt",
    plural: "Megawatts",
    symbol: "MW",
    factor: 1e6,
    system: "Metric",
  },
  {
    id: "hp",
    name: "Mechanical horsepower",
    plural: "Mechanical horsepower",
    symbol: "hp",
    aliases: ["bhp"],
    factor: 550 * 0.3048 * 0.45359237 * 9.80665,
    system: "Horsepower",
  },
  {
    id: "ps",
    name: "Metric horsepower",
    plural: "Metric horsepower",
    symbol: "PS",
    aliases: ["cv"],
    factor: 75 * 9.80665,
    system: "Horsepower",
  },
  {
    id: "ehp",
    name: "Electric horsepower",
    plural: "Electric horsepower",
    symbol: "hp(E)",
    factor: 746,
    system: "Horsepower",
  },
  {
    id: "btuh",
    name: "BTU per hour",
    plural: "BTU per hour",
    symbol: "BTU/h",
    aliases: ["btu/hr", "btu"],
    factor: BTU_PER_HOUR,
    system: "Heating and cooling",
  },
  {
    id: "tr",
    name: "Ton of refrigeration",
    plural: "Tons of refrigeration",
    symbol: "TR",
    aliases: ["ton", "tons"],
    factor: 12000 * BTU_PER_HOUR,
    system: "Heating and cooling",
  },
  {
    id: "kcalh",
    name: "Kilocalorie per hour",
    plural: "Kilocalories per hour",
    symbol: "kcal/h",
    factor: 4184 / 3600,
    system: "Heating and cooling",
  },
];

/** Energy used by something running flat out at this power, for sizes found in a home or workshop. */
export const powerExtras = (watts: number): ValueItem[] =>
  watts >= 1 && watts <= 1e6
    ? [
        {
          label: "Running for 1 hour",
          value: `${formatQuantity(watts / 1000, 3)} kWh (units)`,
        },
        {
          label: "8 h a day, 30 days",
          value: `${formatQuantity((watts / 1000) * 240, 1)} kWh (units)`,
        },
      ]
    : [];
