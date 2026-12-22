"use client";

import { UnitConverter } from "../_kit/unit-converter";
import { AREA_UNITS, readArea } from "./logic";

/** Area converter that also multiplies two sides, such as 12 x 10. */
const AreaConverter = () => (
  <UnitConverter
    units={AREA_UNITS}
    example={{ text: "1200", from: "ft2", to: "m2" }}
    pairs={[
      ["ft2", "m2"],
      ["m2", "ft2"],
      ["ft2", "yd2"],
      ["yd2", "ft2"],
      ["ac", "ha"],
      ["ac", "ft2"],
    ]}
    hint="A number, or two sides such as 12 x 10. Sides in feet give square feet."
    read={readArea}
  />
);

export default AreaConverter;
