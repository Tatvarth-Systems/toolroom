"use client";

import { UnitConverter } from "../_kit/unit-converter";
import { WEIGHT_UNITS, weightExtras } from "./logic";

/** Weight converter with metric, imperial and jewellery units. */
const WeightConverter = () => (
  <UnitConverter
    units={WEIGHT_UNITS}
    example={{ text: "70", from: "kg", to: "lb" }}
    pairs={[
      ["kg", "lb"],
      ["lb", "kg"],
      ["g", "oz"],
      ["oz", "g"],
      ["st", "kg"],
      ["tola", "g"],
    ]}
    hint="A number, or units together such as 7 lb 6 oz or 11 st 4 lb."
    extras={weightExtras}
  />
);

export default WeightConverter;
