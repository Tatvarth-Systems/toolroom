"use client";

import { useState } from "react";

import { SalesTaxCalculator } from "@/components/tool/sales-tax";
import { SelectField } from "@/components/ui/select-field";

import { VAT_RATES, vatFraction } from "./logic";

const EXAMPLE = { add: "450", remove: "540", fromTax: "90" };

/** UK VAT calculator UI: adds or removes VAT at the three UK rates, or works back from the VAT alone. */
const UkVatCalculator = () => {
  const [rateText, setRateText] = useState("20");
  const rate = Number(rateText);

  return (
    <SalesTaxCalculator
      taxName="VAT"
      currency="GBP"
      parts={[{ label: "VAT", rate }]}
      example={EXAMPLE}
      shortcut={(price) => `${price} × ${vatFraction(rate)}`}
    >
      <SelectField
        label="VAT rate"
        value={rateText}
        onChange={setRateText}
        options={VAT_RATES}
      />
    </SalesTaxCalculator>
  );
};

export default UkVatCalculator;
