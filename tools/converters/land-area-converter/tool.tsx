"use client";

import { useId, useState } from "react";

import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { Select } from "@/components/ui/select";
import { formatNumber, readNumber } from "@/lib/money";

import { UnitConverter } from "../_kit/unit-converter";
import { CUSTOM_REGION, landUnits, REGIONS } from "./logic";

/** Land area converter whose bigha and katha follow the state chosen, or a size typed by hand. */
const LandAreaConverter = () => {
  const regionId = useId();
  const [region, setRegion] = useState<string>(REGIONS[0].id);
  const [size, setSize] = useState("");

  const custom = readNumber(size, { exclusiveMin: true });
  const bigha =
    REGIONS.find((candidate) => candidate.id === region)?.bigha ?? custom.value;

  return (
    <UnitConverter
      units={landUnits(region, custom.value)}
      example={{ text: "1", from: "bigha", to: "sqft" }}
      pairs={[
        ["bigha", "acre"],
        ["acre", "bigha"],
        ["katha", "sqft"],
        ["acre", "guntha"],
        ["cent", "sqft"],
        ["gaj", "sqft"],
        ["acre", "hectare"],
      ]}
      hint="A number, or units together such as 2 acre 10 guntha."
      locale="en-IN"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id={regionId}
          label="Where is the land?"
          hint={
            region !== CUSTOM_REGION && bigha
              ? `1 bigha taken as ${formatNumber(bigha)} sq ft. Check it against your land record.`
              : "Sets the size of bigha, katha and biswa."
          }
        >
          <Select
            id={regionId}
            value={region}
            onChange={(event) => setRegion(event.target.value)}
            aria-describedby={`${regionId}-message`}
            className="h-10 w-full"
          >
            {REGIONS.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
            <option value={CUSTOM_REGION}>Another size</option>
          </Select>
        </Field>
        {region === CUSTOM_REGION && (
          <NumberField
            label="Size of 1 bigha"
            suffix="sq ft"
            value={size}
            onChange={setSize}
            error={custom.error}
            hint="Your patwari or land record can tell you."
          />
        )}
      </div>
    </UnitConverter>
  );
};

export default LandAreaConverter;
