"use client";

import { UnitConverter } from "../_kit/unit-converter";
import { LENGTH_UNITS, lengthExtras } from "./logic";

/** Length converter that also reads heights such as 5 ft 8 in. */
const LengthConverter = () => (
  <UnitConverter
    units={LENGTH_UNITS}
    example={{ text: "5 ft 8 in", from: "ft", to: "cm" }}
    pairs={[
      ["cm", "in"],
      ["in", "cm"],
      ["ft", "m"],
      ["m", "ft"],
      ["km", "mi"],
      ["mi", "km"],
    ]}
    hint="A number, a fraction such as 3/8, or units together such as 5 ft 8 in."
    extras={lengthExtras}
  />
);

export default LengthConverter;
