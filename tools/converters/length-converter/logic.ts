import type { ValueItem } from "@/tools/developer/_kit/value-list";

import { formatQuantity, splitUnits, unitById, type Unit } from "../_kit/units";

// The yard and pound agreement of 1959 fixes the inch at exactly 25.4 mm and so the foot, yard and
// mile too. The nautical mile is exactly 1,852 m. Base unit: metre.
export const LENGTH_UNITS: readonly Unit[] = [
  {
    id: "nm",
    name: "Nanometre",
    plural: "Nanometres",
    symbol: "nm",
    aliases: ["nanometer", "nanometers"],
    factor: 1e-9,
    system: "Metric",
  },
  {
    id: "um",
    name: "Micrometre",
    plural: "Micrometres",
    symbol: "µm",
    aliases: ["um", "micron", "microns", "micrometer", "micrometers"],
    factor: 1e-6,
    system: "Metric",
  },
  {
    id: "mm",
    name: "Millimetre",
    plural: "Millimetres",
    symbol: "mm",
    aliases: ["millimeter", "millimeters"],
    factor: 0.001,
    system: "Metric",
  },
  {
    id: "cm",
    name: "Centimetre",
    plural: "Centimetres",
    symbol: "cm",
    aliases: ["centimeter", "centimeters", "cms"],
    factor: 0.01,
    system: "Metric",
  },
  {
    id: "m",
    name: "Metre",
    plural: "Metres",
    symbol: "m",
    aliases: ["meter", "meters", "mtr", "mtrs"],
    factor: 1,
    system: "Metric",
  },
  {
    id: "km",
    name: "Kilometre",
    plural: "Kilometres",
    symbol: "km",
    aliases: ["kilometer", "kilometers", "kms"],
    factor: 1000,
    system: "Metric",
  },
  {
    id: "thou",
    name: "Thou (mil)",
    plural: "Thou (mils)",
    symbol: "thou",
    aliases: ["mil", "mils"],
    factor: 0.0000254,
    system: "Imperial and US",
  },
  {
    id: "in",
    name: "Inch",
    plural: "Inches",
    symbol: "in",
    aliases: ['"', "”", "″", "''"],
    factor: 0.0254,
    system: "Imperial and US",
  },
  {
    id: "ft",
    name: "Foot",
    plural: "Feet",
    symbol: "ft",
    aliases: ["'", "’", "′"],
    factor: 0.3048,
    system: "Imperial and US",
    next: "in",
  },
  {
    id: "yd",
    name: "Yard",
    plural: "Yards",
    symbol: "yd",
    aliases: ["yds", "gaj"],
    factor: 0.9144,
    system: "Imperial and US",
  },
  {
    id: "mi",
    name: "Mile",
    plural: "Miles",
    symbol: "mi",
    factor: 1609.344,
    system: "Imperial and US",
  },
  {
    id: "nmi",
    name: "Nautical mile",
    plural: "Nautical miles",
    symbol: "nmi",
    factor: 1852,
    system: "Imperial and US",
  },
];

const INCH = unitById(LENGTH_UNITS, "in");
const FOOT = unitById(LENGTH_UNITS, "ft");

/** Writes a length in inches the way a tape measure is marked, to the nearest 1/16 inch. */
export const tapeInches = (metres: number): string => {
  const sixteenths = Math.round((metres / INCH.factor) * 16);
  const whole = Math.floor(sixteenths / 16);
  let top = sixteenths % 16;
  let bottom = 16;
  while (top && top % 2 === 0) {
    top /= 2;
    bottom /= 2;
  }
  const parts = [
    ...(whole || !top ? [formatQuantity(whole)] : []),
    ...(top ? [`${top}/${bottom}`] : []),
  ];
  return `${parts.join(" ")} in`;
};

/** Lengths people read as two units or as a fraction, for sizes a person or a room could have. */
export const lengthExtras = (metres: number): ValueItem[] =>
  metres >= 0.001 && metres <= 1000
    ? [
        { label: "Feet and inches", value: splitUnits(metres, FOOT, INCH) },
        { label: "On a tape measure", value: tapeInches(metres) },
      ]
    : [];
