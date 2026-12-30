"use client";

import { useState } from "react";

import { SalesTaxCalculator } from "@/components/tool/sales-tax";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { readNumber } from "@/lib/money";

import { stateByCode, STATES, totalRate } from "./logic";

const EXAMPLE = { add: "80", remove: "86.56", fromTax: "6.56" };

const STATE_OPTIONS = STATES.map(({ code, name, state }) => ({
  value: code,
  label: `${name} (${state}%)`,
}));

/** US sales tax calculator UI: the state's rate plus a local rate that opens at the state's average. */
const UsSalesTaxCalculator = () => {
  const [code, setCode] = useState("TX");
  const [typed, setTyped] = useState<string>();
  const { name, state, local } = stateByCode(code);
  const text = typed ?? String(local);
  const { value = 0, error } = readNumber(text, { max: 15 });
  const rate = totalRate(state, value);

  return (
    <SalesTaxCalculator
      taxName="tax"
      currency="USD"
      parts={[{ label: "Sales tax", rate }]}
      example={EXAMPLE}
      untaxedLabel="Items without tax"
      remark={() =>
        value > 0 && (
          <p className="text-sm text-muted">
            {state > 0
              ? `${rate}% is ${state}% for ${name} and ${value}% for the city, county or district.`
              : `${name} has no state sales tax. The ${value}% is local.`}
          </p>
        )
      }
    >
      <SelectField
        label="State"
        value={code}
        onChange={(next) => {
          setCode(next);
          setTyped(undefined);
        }}
        options={STATE_OPTIONS}
      />
      <NumberField
        label="Local tax"
        suffix="%"
        value={text}
        onChange={setTyped}
        error={error}
        hint={
          typed === undefined && local > 0
            ? `Average in ${name}. Use your city's rate for an exact answer`
            : "City, county and district together"
        }
      />
    </SalesTaxCalculator>
  );
};

export default UsSalesTaxCalculator;
