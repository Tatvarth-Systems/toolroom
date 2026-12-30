import type { CountryCode } from "libphonenumber-js/max";

import { homeCurrency, type CurrencyCode } from "@/lib/home-currency";

const COUNTRIES: Readonly<Partial<Record<CurrencyCode, CountryCode>>> = {
  INR: "IN",
  USD: "US",
  GBP: "GB",
  CAD: "CA",
  AUD: "AU",
  NZD: "NZ",
  SGD: "SG",
  AED: "AE",
  CHF: "CH",
  ZAR: "ZA",
};

/** Guesses the visitor's country from this device's settings. The euro has many, so there the language decides. */
export const homeCountry = (): CountryCode =>
  COUNTRIES[homeCurrency()] ??
  (navigator.languages
    .map((language) => /-([A-Z]{2})\b/.exec(language)?.[1])
    .find((region) => region && region !== "US" && region !== "GB") as
    CountryCode | undefined) ??
  "DE";
