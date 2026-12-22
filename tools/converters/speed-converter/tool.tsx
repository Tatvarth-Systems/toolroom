"use client";

import { UnitConverter } from "../_kit/unit-converter";
import { SPEED_UNITS, speedExtras } from "./logic";

/** Speed converter with running pace and travel time. */
const SpeedConverter = () => (
  <UnitConverter
    units={SPEED_UNITS}
    example={{ text: "100", from: "kmh", to: "mph" }}
    pairs={[
      ["kmh", "mph"],
      ["mph", "kmh"],
      ["ms", "kmh"],
      ["kmh", "ms"],
      ["kn", "kmh"],
    ]}
    hint="A number, or a number with its unit, such as 60 mph."
    extras={speedExtras}
  />
);

export default SpeedConverter;
