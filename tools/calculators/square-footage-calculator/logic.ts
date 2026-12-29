import { formatNumber, roundTo } from "@/lib/money";

import { inSquare } from "../_kit/areas";

const SQ_M_PER_ACRE = 4046.8564224;

/** Writes an area given in square metres in the units people buy and sell by. */
export const areaRows = (
  squareMetres: number,
): { label: string; value: string }[] => {
  const acres = squareMetres / SQ_M_PER_ACRE;
  /** Writes one row. */
  const row = (label: string, value: number, unit: string, decimals = 2) => ({
    label,
    value: `${formatNumber(roundTo(value, decimals), decimals)} ${unit}`,
  });
  return [
    row("Square feet", inSquare(squareMetres, "ft"), "sq ft"),
    row("Square yards", inSquare(squareMetres, "yd"), "sq yd"),
    row("Square metres", squareMetres, "sq m"),
    row("Square inches", inSquare(squareMetres, "in"), "sq in", 0),
    // A room would only show as a string of zeros.
    ...(acres >= 0.01
      ? [row("Acres", acres, roundTo(acres, 3) === 1 ? "acre" : "acres", 3)]
      : []),
  ];
};

/** Adds an allowance for cuts and waste to an area. */
export const withExtra = (area: number, percent: number): number =>
  area * (1 + percent / 100);
