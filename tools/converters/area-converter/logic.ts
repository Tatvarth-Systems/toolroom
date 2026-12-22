import {
  readMeasure,
  readPlainNumber,
  type MeasureResult,
  type Unit,
} from "../_kit/units";

// Squares of the exact 1959 inch, foot, yard and mile. The acre is 43,560 square feet of the
// international foot, the definition NIST has used since 2023. Base unit: square metre.
export const AREA_UNITS: readonly Unit[] = [
  {
    id: "mm2",
    name: "Square millimetre",
    plural: "Square millimetres",
    symbol: "mm²",
    aliases: ["sq mm"],
    factor: 1e-6,
    system: "Metric",
  },
  {
    id: "cm2",
    name: "Square centimetre",
    plural: "Square centimetres",
    symbol: "cm²",
    aliases: ["sq cm"],
    factor: 1e-4,
    system: "Metric",
  },
  {
    id: "m2",
    name: "Square metre",
    plural: "Square metres",
    symbol: "m²",
    aliases: [
      "sq m",
      "sqm",
      "sq mt",
      "sq mtr",
      "square meter",
      "square meters",
    ],
    factor: 1,
    system: "Metric",
  },
  {
    id: "ha",
    name: "Hectare",
    plural: "Hectares",
    symbol: "ha",
    factor: 10000,
    system: "Metric",
  },
  {
    id: "km2",
    name: "Square kilometre",
    plural: "Square kilometres",
    symbol: "km²",
    aliases: ["sq km"],
    factor: 1e6,
    system: "Metric",
  },
  {
    id: "in2",
    name: "Square inch",
    plural: "Square inches",
    symbol: "in²",
    aliases: ["sq in", "sq inch"],
    factor: 0.00064516,
    system: "Imperial and US",
  },
  {
    id: "ft2",
    name: "Square foot",
    plural: "Square feet",
    symbol: "ft²",
    aliases: ["sq ft", "sqft", "sq feet"],
    factor: 0.09290304,
    system: "Imperial and US",
  },
  {
    id: "yd2",
    name: "Square yard (gaj)",
    plural: "Square yards (gaj)",
    symbol: "yd²",
    aliases: [
      "sq yd",
      "sq yard",
      "sq yards",
      "square yard",
      "square yards",
      "gaj",
    ],
    factor: 0.83612736,
    system: "Imperial and US",
  },
  {
    id: "ac",
    name: "Acre",
    plural: "Acres",
    symbol: "ac",
    factor: 4046.8564224,
    system: "Imperial and US",
  },
  {
    id: "mi2",
    name: "Square mile",
    plural: "Square miles",
    symbol: "mi²",
    aliases: ["sq mi", "sq mile", "sq miles"],
    factor: 2589988.110336,
    system: "Imperial and US",
  },
];

/** Reads an area, or two sides such as 12 x 10, which are multiplied. */
export const readArea = (
  text: string,
  units: readonly Unit[],
  chosen: Unit,
): MeasureResult => {
  const sides = text.split(/[x×*]/i);
  if (sides.length !== 2) return readMeasure(text, units, chosen);
  const [length, width] = sides.map(readPlainNumber);
  if (length === undefined || width === undefined)
    return { error: "Type both sides as plain numbers, such as 12 x 10" };
  if (length < 0 || width < 0) return { error: "Can't be negative" };
  return { measure: { value: length * width, unit: chosen, typed: false } };
};
