"use client";

import { UnitConverter } from "../_kit/unit-converter";
import {
  checkTemperature,
  TEMPERATURE_UNITS,
  temperatureWorking,
} from "./logic";

/** Temperature converter that shows the formula with your own number in it. */
const TemperatureConverter = () => (
  <UnitConverter
    units={TEMPERATURE_UNITS}
    example={{ text: "98.6", from: "f", to: "c" }}
    pairs={[
      ["c", "f"],
      ["f", "c"],
      ["c", "k"],
      ["k", "c"],
    ]}
    hint="A number such as 37 or -40. You can add the unit, as in 98.6 F."
    working={temperatureWorking}
    check={checkTemperature}
    allowNegative
  />
);

export default TemperatureConverter;
