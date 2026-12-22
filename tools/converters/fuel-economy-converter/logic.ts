import { readMeasure, type MeasureResult, type Unit } from "../_kit/units";

const MILE = 1.609344;

// Base unit: kilometres per litre. A US gallon is 3.785411784 L and an imperial gallon 4.54609 L.
export const FUEL_UNITS: readonly Unit[] = [
  {
    id: "kmpl",
    name: "Kilometre per litre",
    plural: "Kilometres per litre",
    symbol: "km/L",
    aliases: ["kmpl", "kpl"],
    factor: 1,
    system: "Metric",
  },
  // The alias has no digits because the reader would take the 100 for another amount.
  {
    id: "l100",
    name: "Litre per 100 km",
    plural: "Litres per 100 km",
    symbol: "L/100 km",
    aliases: ["l/hundredkm"],
    factor: 100,
    inverse: true,
    system: "Metric",
  },
  {
    id: "us-mpg",
    name: "Mile per US gallon",
    plural: "Miles per US gallon",
    symbol: "US mpg",
    aliases: ["mpg us"],
    factor: MILE / 3.785411784,
    system: "Miles",
  },
  {
    id: "uk-mpg",
    name: "Mile per imperial gallon",
    plural: "Miles per imperial gallon",
    symbol: "UK mpg",
    aliases: ["mpg uk"],
    factor: MILE / 4.54609,
    system: "Miles",
  },
  {
    id: "mpl",
    name: "Mile per litre",
    plural: "Miles per litre",
    symbol: "mi/L",
    factor: MILE,
    system: "Miles",
  },
];

/** Reads a fuel figure, including one typed as 5.5 L/100 km. */
export const readFuel = (
  text: string,
  units: readonly Unit[],
  chosen: Unit,
): MeasureResult =>
  readMeasure(
    text.replace(/l\s*\/\s*100\s*kms?/i, "l/hundredkm"),
    units,
    chosen,
  );

/** Rejects zero, which has no meaning the other way up. */
export const checkFuel = (kmPerLitre: number): string | undefined =>
  Number.isFinite(kmPerLitre) && kmPerLitre > 0
    ? undefined
    : "Must be more than 0";
