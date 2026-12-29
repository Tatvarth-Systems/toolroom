/** A rate below or beside the standard one, with what it is usually for. */
export type ReducedRate = { rate: number; use: string };

export type EuCountry = {
  /** ISO 3166-1 code. */
  code: string;
  name: string;
  currency: string;
  /** What the tax is called on invoices there. */
  vatName: string;
  standard: number;
  reduced: readonly ReducedRate[];
};

/**
 * VAT rates in the European Union. Checked on 29 December 2026 against the table of Your Europe
 * (July 2026) and two tables of September and January 2026. Austria's 4.9% started on 1 July 2026.
 * The uses are examples only: each country has its own lists.
 */
export const EU_COUNTRIES: readonly EuCountry[] = [
  {
    code: "AT",
    name: "Austria",
    currency: "EUR",
    vatName: "USt",
    standard: 20,
    reduced: [
      { rate: 13, use: "some culture and farm goods" },
      { rate: 10, use: "most food, books, rent, hotels" },
      { rate: 4.9, use: "some basic food" },
    ],
  },
  {
    code: "BE",
    name: "Belgium",
    currency: "EUR",
    vatName: "TVA/BTW",
    standard: 21,
    reduced: [
      { rate: 12, use: "restaurant meals, hotels" },
      { rate: 6, use: "food, medicines, books" },
    ],
  },
  {
    code: "BG",
    name: "Bulgaria",
    currency: "EUR",
    vatName: "DDS",
    standard: 20,
    reduced: [{ rate: 9, use: "hotels, books" }],
  },
  {
    code: "HR",
    name: "Croatia",
    currency: "EUR",
    vatName: "PDV",
    standard: 25,
    reduced: [
      { rate: 13, use: "hotels, restaurant meals" },
      { rate: 5, use: "basic food, medicines, books" },
    ],
  },
  {
    code: "CY",
    name: "Cyprus",
    currency: "EUR",
    vatName: "FPA",
    standard: 19,
    reduced: [
      { rate: 9, use: "hotels, restaurant meals" },
      { rate: 5, use: "food, medicines" },
      { rate: 3, use: "books and some other goods" },
    ],
  },
  {
    code: "CZ",
    name: "Czechia",
    currency: "CZK",
    vatName: "DPH",
    standard: 21,
    reduced: [{ rate: 12, use: "food, medicines, hotels" }],
  },
  {
    code: "DK",
    name: "Denmark",
    currency: "DKK",
    vatName: "moms",
    standard: 25,
    reduced: [],
  },
  {
    code: "EE",
    name: "Estonia",
    currency: "EUR",
    vatName: "käibemaks",
    standard: 24,
    reduced: [
      { rate: 13, use: "hotels" },
      { rate: 9, use: "books, medicines" },
    ],
  },
  {
    code: "FI",
    name: "Finland",
    currency: "EUR",
    vatName: "ALV",
    standard: 25.5,
    reduced: [
      { rate: 13.5, use: "food, medicines, hotels, books" },
      { rate: 10, use: "newspapers and magazines" },
    ],
  },
  {
    code: "FR",
    name: "France",
    currency: "EUR",
    vatName: "TVA",
    standard: 20,
    reduced: [
      { rate: 10, use: "restaurant meals, hotels, transport" },
      { rate: 5.5, use: "food, books" },
      { rate: 2.1, use: "some medicines, newspapers" },
    ],
  },
  {
    code: "DE",
    name: "Germany",
    currency: "EUR",
    vatName: "USt",
    standard: 19,
    reduced: [{ rate: 7, use: "food, books, hotels, restaurant meals" }],
  },
  {
    code: "GR",
    name: "Greece",
    currency: "EUR",
    vatName: "FPA",
    standard: 24,
    reduced: [
      { rate: 13, use: "food, hotels" },
      { rate: 6, use: "medicines, books" },
    ],
  },
  {
    code: "HU",
    name: "Hungary",
    currency: "HUF",
    vatName: "ÁFA",
    standard: 27,
    reduced: [
      { rate: 18, use: "some dairy and baked goods" },
      { rate: 5, use: "medicines, books, some basic food" },
    ],
  },
  {
    code: "IE",
    name: "Ireland",
    currency: "EUR",
    vatName: "VAT",
    standard: 23,
    reduced: [
      { rate: 13.5, use: "building work, some fuel" },
      { rate: 9, use: "restaurant meals, hairdressing, newspapers" },
      { rate: 4.8, use: "livestock" },
    ],
  },
  {
    code: "IT",
    name: "Italy",
    currency: "EUR",
    vatName: "IVA",
    standard: 22,
    reduced: [
      { rate: 10, use: "hotels, restaurant meals, some food" },
      { rate: 5, use: "some health and social services" },
      { rate: 4, use: "basic food, books" },
    ],
  },
  {
    code: "LV",
    name: "Latvia",
    currency: "EUR",
    vatName: "PVN",
    standard: 21,
    reduced: [
      { rate: 12, use: "medicines, hotels" },
      { rate: 5, use: "books, newspapers" },
    ],
  },
  {
    code: "LT",
    name: "Lithuania",
    currency: "EUR",
    vatName: "PVM",
    standard: 21,
    reduced: [
      { rate: 12, use: "hotels, transport" },
      { rate: 5, use: "medicines, books" },
    ],
  },
  {
    code: "LU",
    name: "Luxembourg",
    currency: "EUR",
    vatName: "TVA",
    standard: 17,
    reduced: [
      { rate: 14, use: "some wines and services" },
      { rate: 8, use: "gas and electricity" },
      { rate: 3, use: "food, books, medicines, hotels" },
    ],
  },
  {
    code: "MT",
    name: "Malta",
    currency: "EUR",
    vatName: "VAT",
    standard: 18,
    reduced: [
      { rate: 12, use: "a few services" },
      { rate: 7, use: "hotels" },
      { rate: 5, use: "electricity, books" },
    ],
  },
  {
    code: "NL",
    name: "Netherlands",
    currency: "EUR",
    vatName: "BTW",
    standard: 21,
    reduced: [{ rate: 9, use: "food, medicines, books" }],
  },
  {
    code: "PL",
    name: "Poland",
    currency: "PLN",
    vatName: "VAT",
    standard: 23,
    reduced: [
      { rate: 8, use: "medicines, hotels, restaurant meals" },
      { rate: 5, use: "basic food, books" },
    ],
  },
  {
    code: "PT",
    name: "Portugal",
    currency: "EUR",
    vatName: "IVA",
    standard: 23,
    reduced: [
      { rate: 13, use: "restaurant meals, some food" },
      { rate: 6, use: "basic food, books, hotels" },
    ],
  },
  {
    code: "RO",
    name: "Romania",
    currency: "RON",
    vatName: "TVA",
    standard: 21,
    reduced: [{ rate: 11, use: "food, medicines, books, hotels" }],
  },
  {
    code: "SK",
    name: "Slovakia",
    currency: "EUR",
    vatName: "DPH",
    standard: 23,
    reduced: [
      { rate: 19, use: "some food, electricity" },
      { rate: 5, use: "basic food, medicines, books" },
    ],
  },
  {
    code: "SI",
    name: "Slovenia",
    currency: "EUR",
    vatName: "DDV",
    standard: 22,
    reduced: [
      { rate: 9.5, use: "food, medicines, hotels" },
      { rate: 5, use: "books" },
    ],
  },
  {
    code: "ES",
    name: "Spain",
    currency: "EUR",
    vatName: "IVA",
    standard: 21,
    reduced: [
      { rate: 10, use: "food, hotels, restaurant meals" },
      { rate: 4, use: "basic food, books, medicines" },
    ],
  },
  {
    code: "SE",
    name: "Sweden",
    currency: "SEK",
    vatName: "moms",
    standard: 25,
    reduced: [
      { rate: 12, use: "hotels, restaurant meals" },
      { rate: 6, use: "books, transport, food until the end of 2027" },
    ],
  },
];

/** Finds an EU country by its code. */
export const euCountry = (code: string): EuCountry | undefined =>
  EU_COUNTRIES.find((country) => country.code === code);
