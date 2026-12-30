"use client";

import { SalesTaxCalculator } from "@/components/tool/sales-tax";

import { GST, needsTaxInvoice } from "./logic";

const EXAMPLE = { add: "350", remove: "1,100", fromTax: "100" };

/** Australia GST calculator UI: 10% added, or one-eleventh taken out, with GST-free items kept apart. */
const AustraliaGstCalculator = () => (
  <SalesTaxCalculator
    taxName="GST"
    currency="AUD"
    parts={[GST]}
    example={EXAMPLE}
    untaxedLabel="GST-free items"
    shortcut={(price) => `${price} ÷ 11`}
    remark={(result) => (
      <p className="text-sm leading-relaxed text-muted">
        {needsTaxInvoice(result.net + result.tax)
          ? "The taxed part is over $82.50, so a seller registered for GST must give a tax invoice."
          : "The taxed part is $82.50 or less, so a tax invoice isn't required."}
      </p>
    )}
  />
);

export default AustraliaGstCalculator;
