"use client";

import { UnitConverter } from "../_kit/unit-converter";
import { ENERGY_UNITS } from "./logic";

/** Energy converter for food, electricity, heat and physics. */
const EnergyConverter = () => (
  <UnitConverter
    units={ENERGY_UNITS}
    example={{ text: "250", from: "kcal", to: "kj" }}
    pairs={[
      ["kcal", "kj"],
      ["kj", "kcal"],
      ["kwh", "mj"],
      ["kwh", "btu"],
      ["btu", "kj"],
      ["j", "cal"],
    ]}
    hint="A number, or a number with its unit, such as 250 kcal or 1.5 kWh."
  />
);

export default EnergyConverter;
