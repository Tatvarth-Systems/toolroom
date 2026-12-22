"use client";

import { useState } from "react";

import { NumberField } from "@/components/ui/number-field";
import { readNumber } from "@/lib/money";

import { UnitConverter } from "../_kit/unit-converter";
import { DATA_UNITS, dataExtras } from "./logic";

/** Data size converter with binary units, bits and a download time at the visitor's own speed. */
const DataSizeConverter = () => {
  const [speed, setSpeed] = useState("100");
  const mbps = readNumber(speed, { exclusiveMin: true });

  return (
    <UnitConverter
      units={DATA_UNITS}
      example={{ text: "1", from: "tb", to: "gib" }}
      pairs={[
        ["mb", "gb"],
        ["gb", "mb"],
        ["gb", "tb"],
        ["gb", "gib"],
        ["mbit", "mb"],
        ["kb", "mb"],
      ]}
      hint="A number, or a number with its unit, such as 700 MB."
      extras={(bytes) => dataExtras(bytes, mbps.value)}
      after={
        <NumberField
          label="Connection speed"
          suffix="Mbps"
          value={speed}
          onChange={setSpeed}
          error={mbps.error}
          hint="For the download time. Plans and speed tests quote this figure."
          className="sm:max-w-xs"
        />
      }
    />
  );
};

export default DataSizeConverter;
