import type { ValueItem } from "@/tools/developer/_kit/value-list";

import type { Unit } from "../_kit/units";

// Base unit: metre per second. A knot is one nautical mile (exactly 1,852 m) an hour.
export const SPEED_UNITS: readonly Unit[] = [
  {
    id: "kmh",
    name: "Kilometre per hour",
    plural: "Kilometres per hour",
    symbol: "km/h",
    aliases: ["kmh", "kmph", "kph"],
    factor: 1 / 3.6,
    system: "Metric",
  },
  {
    id: "ms",
    name: "Metre per second",
    plural: "Metres per second",
    symbol: "m/s",
    aliases: ["mps"],
    factor: 1,
    system: "Metric",
  },
  {
    id: "mph",
    name: "Mile per hour",
    plural: "Miles per hour",
    symbol: "mph",
    factor: 0.44704,
    system: "Imperial and US",
  },
  {
    id: "fts",
    name: "Foot per second",
    plural: "Feet per second",
    symbol: "ft/s",
    aliases: ["fps"],
    factor: 0.3048,
    system: "Imperial and US",
  },
  {
    id: "kn",
    name: "Knot",
    plural: "Knots",
    symbol: "kn",
    aliases: ["kt", "kts"],
    factor: 1852 / 3600,
    system: "Sea and air",
  },
];

/** Writes seconds as 5:30, or 1:05:30 past an hour. */
export const clockTime = (seconds: number): string => {
  const total = Math.round(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const rest = String(total % 60).padStart(2, "0");
  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}`
    : `${minutes}:${rest}`;
};

/** Writes a travel time in hours and minutes, e.g. "1 h 40 min". */
const travelTime = (seconds: number): string => {
  const minutes = Math.max(1, Math.round(seconds / 60));
  const hours = Math.floor(minutes / 60);
  return [hours && `${hours} h`, minutes % 60 && `${minutes % 60} min`]
    .filter(Boolean)
    .join(" ");
};

/** Pace and travel time for speeds a runner, vehicle or plane could have. */
export const speedExtras = (metresPerSecond: number): ValueItem[] =>
  metresPerSecond >= 0.3 && metresPerSecond <= 1000
    ? [
        {
          label: "Pace per km",
          value: `${clockTime(1000 / metresPerSecond)} min/km`,
        },
        {
          label: "Pace per mile",
          value: `${clockTime(1609.344 / metresPerSecond)} min/mile`,
        },
        {
          label: "Time for 100 km",
          value: travelTime(100000 / metresPerSecond),
        },
      ]
    : [];
