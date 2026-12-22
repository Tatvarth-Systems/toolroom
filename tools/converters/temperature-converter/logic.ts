import type { WorkingStep } from "@/components/tool/working";

import { convert, formatQuantity, withUnit, type Unit } from "../_kit/units";

// Base unit: kelvin. Celsius is offset by exactly 273.15; Fahrenheit and Rankine degrees are 5/9 of a kelvin.
export const TEMPERATURE_UNITS: readonly Unit[] = [
  {
    id: "c",
    name: "Celsius",
    plural: "Celsius",
    symbol: "°C",
    aliases: ["c", "deg c", "degrees c", "degrees celsius", "centigrade"],
    factor: 1,
    offset: 273.15,
    system: "Everyday",
  },
  {
    id: "f",
    name: "Fahrenheit",
    plural: "Fahrenheit",
    symbol: "°F",
    aliases: ["f", "deg f", "degrees f", "degrees fahrenheit"],
    factor: 5 / 9,
    offset: 459.67,
    system: "Everyday",
  },
  {
    id: "k",
    name: "Kelvin",
    plural: "Kelvin",
    symbol: "K",
    aliases: ["kelvins"],
    factor: 1,
    system: "Scientific",
  },
  {
    id: "r",
    name: "Rankine",
    plural: "Rankine",
    symbol: "°R",
    aliases: ["r"],
    factor: 5 / 9,
    system: "Scientific",
  },
];

/** Says when a temperature is colder than anything can be. */
export const checkTemperature = (kelvin: number): string | undefined =>
  // A hair of slack, because −459.67 °F can come out as −0.00000000001 K.
  kelvin < -1e-9
    ? "Below absolute zero (−273.15 °C), so it can't exist"
    : undefined;

/** Shows the sum for the conversion, using the formula people are taught where there is one. */
export const temperatureWorking = (
  value: number,
  from: Unit,
  to: Unit,
): WorkingStep[] => {
  const result = withUnit(convert(value, from, to), to);
  const amount = formatQuantity(value, 10);
  const shown = value < 0 ? `(${amount})` : amount;
  if (from.id === "c" && to.id === "f")
    return [
      {
        label: "Multiply by 9/5",
        sum: `${shown} × 9 ÷ 5`,
        result: formatQuantity((value * 9) / 5, 10),
      },
      {
        label: "Add 32",
        sum: `${formatQuantity((value * 9) / 5, 10)} + 32`,
        result,
      },
    ];
  if (from.id === "f" && to.id === "c")
    return [
      {
        label: "Take away 32",
        sum: `${amount} − 32`,
        result: formatQuantity(value - 32, 10),
      },
      {
        label: "Multiply by 5/9",
        sum: `${formatQuantity(value - 32, 10)} × 5 ÷ 9`,
        result,
      },
    ];

  const offset = from.offset ?? 0;
  const absolute = value + offset;
  const scaled = (absolute * from.factor) / to.factor;
  return [
    ...(offset
      ? [
          {
            label: "Count from absolute zero",
            sum: `${amount} + ${offset}`,
            result:
              from.factor === to.factor && !to.offset
                ? result
                : formatQuantity(absolute, 10),
          },
        ]
      : []),
    ...(from.factor !== to.factor
      ? [
          {
            label: "Change the size of the degree",
            sum: `${formatQuantity(absolute, 10)} × ${from.factor > to.factor ? "9 ÷ 5" : "5 ÷ 9"}`,
            result: to.offset ? formatQuantity(scaled, 10) : result,
          },
        ]
      : []),
    ...(to.offset
      ? [
          {
            label: `Move to the ${to.name} zero`,
            sum: `${formatQuantity(scaled, 10)} − ${to.offset}`,
            result,
          },
        ]
      : []),
  ];
};
