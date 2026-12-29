import type { EuCountry } from "../_kit/eu";

/** Writes a percentage without needless decimals. */
export const rateText = (rate: number): string => `${rate}%`;

/** Lists the rates of a country for a dropdown, the standard one first. */
export const rateOptions = (
  country: EuCountry,
): { value: string; label: string }[] => [
  {
    value: String(country.standard),
    label: `${rateText(country.standard)}, standard`,
  },
  ...country.reduced.map(({ rate, use }) => ({
    value: String(rate),
    label: `${rateText(rate)}, ${use}`,
  })),
  { value: "0", label: "0%, exempt or reverse charge" },
];

/** Keeps a chosen rate when the new country has it too, and falls back to the standard rate. */
export const keepRate = (country: EuCountry, rate: string): string =>
  rate === "0" || country.reduced.some((item) => String(item.rate) === rate)
    ? rate
    : String(country.standard);
