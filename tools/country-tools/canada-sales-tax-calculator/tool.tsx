"use client";

import { useState } from "react";

import { SalesTaxCalculator } from "@/components/tool/sales-tax";
import { Checkbox } from "@/components/ui/checkbox";
import { SelectField } from "@/components/ui/select-field";
import { combinedRate } from "@/lib/sales-tax";

import { PROVINCES, taxesIn } from "./logic";

const EXAMPLE = { add: "200", remove: "226", fromTax: "26" };

const PROVINCE_OPTIONS = PROVINCES.map((province) => ({
  value: province.code,
  label: `${province.name} (${combinedRate(taxesIn(province))}%)`,
}));

/** Canada sales tax calculator UI: GST, HST, PST, RST and QST for the province the customer is in. */
const CanadaSalesTaxCalculator = () => {
  const [code, setCode] = useState("ON");
  const [skipProvincial, setSkipProvincial] = useState(false);
  const province =
    PROVINCES.find((entry) => entry.code === code) ?? PROVINCES[0];
  const { provincial } = province;

  return (
    <SalesTaxCalculator
      taxName="tax"
      currency="CAD"
      parts={taxesIn(province, !skipProvincial)}
      example={EXAMPLE}
    >
      <div className="space-y-2">
        <SelectField
          label="Customer's province or territory"
          value={code}
          onChange={setCode}
          options={PROVINCE_OPTIONS}
        />
        {provincial && (
          <Checkbox
            label={`No ${provincial.label} on this sale`}
            checked={skipProvincial}
            onChange={(event) => setSkipProvincial(event.target.checked)}
          />
        )}
      </div>
    </SalesTaxCalculator>
  );
};

export default CanadaSalesTaxCalculator;
