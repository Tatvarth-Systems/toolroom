/** Currencies the money tools offer, rupees first because most visitors are in India. */
export const CURRENCIES = [
  { code: "INR", symbol: "₹", name: "Indian rupee (₹)" },
  { code: "USD", symbol: "$", name: "US dollar ($)" },
  { code: "EUR", symbol: "€", name: "Euro (€)" },
  { code: "GBP", symbol: "£", name: "British pound (£)" },
  { code: "CAD", symbol: "$", name: "Canadian dollar ($)" },
  { code: "AUD", symbol: "$", name: "Australian dollar ($)" },
  { code: "NZD", symbol: "$", name: "New Zealand dollar ($)" },
  { code: "SGD", symbol: "$", name: "Singapore dollar ($)" },
  { code: "AED", symbol: "AED", name: "UAE dirham (AED)" },
  { code: "CHF", symbol: "CHF", name: "Swiss franc (CHF)" },
  { code: "ZAR", symbol: "R", name: "South African rand (R)" },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]["code"];

/** Turns lists of names into a lookup from each name to its currency. */
const lookup = (
  lists: Partial<Record<CurrencyCode, string>>,
): ReadonlyMap<string, CurrencyCode> =>
  new Map(
    Object.entries(lists).flatMap(([code, names]) =>
      names.split(" ").map((name) => [name, code as CurrencyCode] as const),
    ),
  );

/** Time zones of the IANA database, with the older names that some browsers still report. */
const ZONES = lookup({
  INR: "Asia/Kolkata Asia/Calcutta",
  USD: "America/New_York America/Detroit America/Chicago America/Menominee America/Denver America/Boise America/Phoenix America/Los_Angeles America/Anchorage America/Juneau America/Sitka America/Metlakatla America/Yakutat America/Nome America/Adak America/Puerto_Rico America/Indianapolis America/Louisville Pacific/Honolulu Pacific/Guam",
  EUR: "Europe/Amsterdam Europe/Andorra Europe/Athens Europe/Berlin Europe/Bratislava Europe/Brussels Europe/Busingen Europe/Dublin Europe/Helsinki Europe/Lisbon Europe/Ljubljana Europe/Luxembourg Europe/Madrid Europe/Malta Europe/Mariehamn Europe/Monaco Europe/Paris Europe/Podgorica Europe/Riga Europe/Rome Europe/San_Marino Europe/Sofia Europe/Tallinn Europe/Vatican Europe/Vienna Europe/Vilnius Europe/Zagreb Asia/Nicosia Asia/Famagusta Atlantic/Azores Atlantic/Canary Atlantic/Madeira Africa/Ceuta",
  GBP: "Europe/London Europe/Belfast Europe/Jersey Europe/Guernsey Europe/Isle_of_Man",
  CAD: "America/Toronto America/Montreal America/Vancouver America/Edmonton America/Winnipeg America/Halifax America/St_Johns America/Regina America/Moncton America/Glace_Bay America/Goose_Bay America/Whitehorse America/Yellowknife America/Iqaluit America/Rankin_Inlet America/Resolute America/Cambridge_Bay America/Inuvik America/Dawson America/Dawson_Creek America/Fort_Nelson America/Creston America/Swift_Current America/Thunder_Bay America/Nipigon America/Rainy_River America/Pangnirtung America/Atikokan America/Blanc-Sablon",
  NZD: "Pacific/Auckland Pacific/Chatham",
  SGD: "Asia/Singapore",
  AED: "Asia/Dubai",
  CHF: "Europe/Zurich Europe/Vaduz",
  ZAR: "Africa/Johannesburg",
});

/** Areas whose zones all share one currency, such as America/Indiana/Knox. */
const ZONE_AREAS: readonly (readonly [string, CurrencyCode])[] = [
  ["America/Indiana/", "USD"],
  ["America/Kentucky/", "USD"],
  ["America/North_Dakota/", "USD"],
  ["Australia/", "AUD"],
];

/** Countries by ISO 3166-1 code, for language settings such as en-GB. */
const REGIONS = lookup({
  INR: "IN",
  USD: "US PR GU",
  EUR: "AT BE BG CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK",
  GBP: "GB",
  CAD: "CA",
  AUD: "AU",
  NZD: "NZ",
  SGD: "SG",
  AED: "AE",
  CHF: "CH LI",
  ZAR: "ZA",
});

/**
 * Guesses the visitor's currency. The time zone comes first, because many computers in India run in
 * US English; the region of the language only decides where the zone isn't listed. Otherwise rupees.
 */
export const currencyFor = (
  timeZone: string | undefined,
  languages: readonly string[],
): CurrencyCode => {
  const zone = timeZone ?? "";
  const byZone =
    ZONES.get(zone) ?? ZONE_AREAS.find(([area]) => zone.startsWith(area))?.[1];
  if (byZone) return byZone;
  for (const language of languages) {
    const region = /[-_]([A-Z]{2})\b/i.exec(language)?.[1].toUpperCase();
    const currency = region && REGIONS.get(region);
    if (currency) return currency;
  }
  return "INR";
};

/** Returns the digit grouping that is usual where a currency is used: lakhs in India, thousands elsewhere. */
export const groupingFor = (home: CurrencyCode): string =>
  home === "INR" ? "en-IN" : "en-US";

let guess: CurrencyCode | undefined;

/** Reads the guess from this device's settings, once; nothing is stored or sent. */
export const homeCurrency = (): CurrencyCode =>
  (guess ??= currencyFor(
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    navigator.languages,
  ));
