import { formatNumber, parseAmount, roundTo } from "@/lib/money";

export const ROOM_UNITS = [
  { value: "ft", label: "Feet" },
  { value: "m", label: "Metres" },
] as const;

export type RoomUnit = (typeof ROOM_UNITS)[number]["value"];

export const METRES_PER_FOOT = 0.3048;
export const SQ_M_PER_SQ_FT = METRES_PER_FOOT ** 2;

/** Names the square unit that goes with a length unit. */
export const areaUnit = (unit: RoomUnit): string =>
  unit === "ft" ? "sq ft" : "sq m";

/** Turns an area into square metres. */
export const toSquareMetres = (area: number, unit: RoomUnit): number =>
  unit === "ft" ? area * SQ_M_PER_SQ_FT : area;

/** Writes an area given in square metres in the chosen unit. */
export const formatArea = (squareMetres: number, unit: RoomUnit): string =>
  `${formatNumber(roundTo(unit === "ft" ? squareMetres / SQ_M_PER_SQ_FT : squareMetres, 1), 1)} ${areaUnit(unit)}`;

/** Rewrites a typed length or, with power 2, area in another unit; anything unreadable is left alone. */
export const convertTyped = (
  text: string,
  to: RoomUnit,
  power: 1 | 2 = 1,
): string => {
  const value = parseAmount(text);
  if (value === undefined) return text;
  const factor = METRES_PER_FOOT ** power;
  return String(roundTo(to === "m" ? value * factor : value / factor, 2));
};
