import type { TaxPart } from "@/lib/sales-tax";

/** One province or territory and what it charges on a sale. */
export type Province = {
  code: string;
  name: string;
  /** Federal GST, or the HST that replaces it. */
  federal: TaxPart;
  /** Separate provincial tax, where there is one. */
  provincial?: TaxPart;
};

const GST: TaxPart = { label: "GST", rate: 5 };

/** Builds a harmonised sales tax. */
const hst = (rate: number): TaxPart => ({ label: "HST", rate });

/** Rates from the Canada Revenue Agency's GST/HST table, checked on 17 December 2026. */
export const PROVINCES: readonly Province[] = [
  { code: "AB", name: "Alberta", federal: GST },
  {
    code: "BC",
    name: "British Columbia",
    federal: GST,
    provincial: { label: "PST", rate: 7 },
  },
  {
    code: "MB",
    name: "Manitoba",
    federal: GST,
    provincial: { label: "RST", rate: 7 },
  },
  { code: "NB", name: "New Brunswick", federal: hst(15) },
  { code: "NL", name: "Newfoundland and Labrador", federal: hst(15) },
  { code: "NT", name: "Northwest Territories", federal: GST },
  { code: "NS", name: "Nova Scotia", federal: hst(14) },
  { code: "NU", name: "Nunavut", federal: GST },
  { code: "ON", name: "Ontario", federal: hst(13) },
  { code: "PE", name: "Prince Edward Island", federal: hst(15) },
  {
    code: "QC",
    name: "Quebec",
    federal: GST,
    provincial: { label: "QST", rate: 9.975 },
  },
  {
    code: "SK",
    name: "Saskatchewan",
    federal: GST,
    provincial: { label: "PST", rate: 6 },
  },
  { code: "YT", name: "Yukon", federal: GST },
];

/** Lists the taxes on a sale in a province, leaving out the provincial one when it doesn't apply. */
export const taxesIn = (
  province: Province,
  withProvincial = true,
): readonly TaxPart[] =>
  province.provincial && withProvincial
    ? [province.federal, province.provincial]
    : [province.federal];
