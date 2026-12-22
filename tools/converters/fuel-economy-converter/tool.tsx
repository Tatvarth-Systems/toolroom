"use client";

import { UnitConverter } from "../_kit/unit-converter";
import { checkFuel, FUEL_UNITS, readFuel } from "./logic";

/** Fuel economy converter that handles litres per 100 km, which runs the other way. */
const FuelEconomyConverter = () => (
  <UnitConverter
    units={FUEL_UNITS}
    example={{ text: "20", from: "kmpl", to: "us-mpg" }}
    pairs={[
      ["kmpl", "l100"],
      ["l100", "kmpl"],
      ["us-mpg", "kmpl"],
      ["uk-mpg", "kmpl"],
      ["us-mpg", "l100"],
      ["us-mpg", "uk-mpg"],
    ]}
    hint="A number, or a number with its unit, such as 18 kmpl or 5.5 L/100 km."
    read={readFuel}
    check={checkFuel}
  />
);

export default FuelEconomyConverter;
