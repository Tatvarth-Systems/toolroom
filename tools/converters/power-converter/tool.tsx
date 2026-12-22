"use client";

import { UnitConverter } from "../_kit/unit-converter";
import { POWER_UNITS, powerExtras } from "./logic";

/** Power converter with three kinds of horsepower and tons of cooling. */
const PowerConverter = () => (
  <UnitConverter
    units={POWER_UNITS}
    example={{ text: "1.5", from: "tr", to: "kw" }}
    pairs={[
      ["hp", "kw"],
      ["kw", "hp"],
      ["ps", "hp"],
      ["hp", "w"],
      ["tr", "kw"],
      ["btuh", "tr"],
    ]}
    hint="A number, or a number with its unit, such as 1.5 ton or 18000 BTU."
    extras={powerExtras}
  />
);

export default PowerConverter;
