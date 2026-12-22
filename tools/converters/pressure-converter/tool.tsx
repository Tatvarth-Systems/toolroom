"use client";

import { UnitConverter } from "../_kit/unit-converter";
import { PRESSURE_UNITS } from "./logic";

/** Pressure converter for tyres, weather, blood pressure and engineering. */
const PressureConverter = () => (
  <UnitConverter
    units={PRESSURE_UNITS}
    example={{ text: "32", from: "psi", to: "bar" }}
    pairs={[
      ["psi", "bar"],
      ["bar", "psi"],
      ["psi", "kpa"],
      ["kpa", "psi"],
      ["mmhg", "kpa"],
      ["hpa", "inhg"],
    ]}
    hint="A number, or a number with its unit, such as 32 psi or 1013 mbar."
    allowNegative
  />
);

export default PressureConverter;
