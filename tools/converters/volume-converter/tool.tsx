"use client";

import { UnitConverter } from "../_kit/unit-converter";
import { VOLUME_UNITS } from "./logic";

/** Volume converter that keeps US and imperial measures apart. */
const VolumeConverter = () => (
  <UnitConverter
    units={VOLUME_UNITS}
    example={{ text: "1", from: "us-gal", to: "l" }}
    pairs={[
      ["l", "us-gal"],
      ["us-gal", "l"],
      ["uk-gal", "l"],
      ["us-floz", "ml"],
      ["cup", "ml"],
      ["ft3", "l"],
    ]}
    hint="A number, a fraction such as 1 1/2, or a unit too, such as 750 ml."
  />
);

export default VolumeConverter;
