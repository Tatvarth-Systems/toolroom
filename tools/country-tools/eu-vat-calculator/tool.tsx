"use client";

import { useState } from "react";

import { SalesTaxCalculator } from "@/components/tool/sales-tax";
import { SelectField } from "@/components/ui/select-field";

import { EU_COUNTRIES, euCountry } from "../_kit/eu";
import { keepRate, rateOptions } from "./logic";

const EXAMPLE = { add: "250", remove: "297.50", fromTax: "47.50" };

const COUNTRY_OPTIONS = EU_COUNTRIES.map(({ code, name, standard }) => ({
  value: code,
  label: `${name}, ${standard}%`,
}));

/** EU VAT calculator UI: adds or removes VAT at any rate of the 27 member states. */
const EuVatCalculator = () => {
  const [code, setCode] = useState("DE");
  const [rate, setRate] = useState("19");
  const country = euCountry(code)!;

  return (
    <SalesTaxCalculator
      taxName="VAT"
      currency={country.currency}
      symbol={country.currency === "EUR" ? "€" : country.currency}
      parts={[{ label: "VAT", rate: Number(rate) }]}
      example={EXAMPLE}
      remark={() =>
        country.vatName !== "VAT" && (
          <p className="text-sm text-muted">
            VAT is called {country.vatName} on invoices from {country.name}.
          </p>
        )
      }
    >
      <SelectField
        label="Country"
        value={code}
        onChange={(next) => {
          setCode(next);
          setRate(keepRate(euCountry(next)!, rate));
        }}
        options={COUNTRY_OPTIONS}
      />
      <SelectField
        label="VAT rate"
        value={rate}
        onChange={setRate}
        options={rateOptions(country)}
        hint="Examples only. Check which rate your product has"
      />
    </SalesTaxCalculator>
  );
};

export default EuVatCalculator;
