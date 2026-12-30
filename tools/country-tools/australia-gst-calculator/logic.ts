import type { TaxPart } from "@/lib/sales-tax";

/** Australia's single GST rate. Source: business.gov.au, checked on 17 December 2026. */
export const GST: TaxPart = { label: "GST", rate: 10 };

/** Sales above this, with GST, need a tax invoice. */
export const TAX_INVOICE_LIMIT = 82.5;

/** Says whether a GST-registered seller must give a tax invoice: the taxable part is over the limit. */
export const needsTaxInvoice = (taxableWithGst: number): boolean =>
  taxableWithGst > TAX_INVOICE_LIMIT;
