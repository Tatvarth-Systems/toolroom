/** UK VAT rates with what each usually covers. Source: GOV.UK VAT rates, checked on 17 December 2026. */
export const VAT_RATES = [
  { value: "20", label: "20% standard" },
  { value: "5", label: "5% reduced" },
  { value: "0", label: "0% zero-rated" },
] as const;

/** Writes the share of a VAT-inclusive price that is VAT, e.g. "1/6" at 20% or "1/21" at 5%. */
export const vatFraction = (rate: number): string => {
  let [top, bottom] = [rate, 100 + rate];
  while (bottom) [top, bottom] = [bottom, top % bottom];
  return `${rate / top}/${(100 + rate) / top}`;
};
