import { roundTo } from "./money";

const ONES = [
  "Zero",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
] as const;
const TENS = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
] as const;

/** Hindi has its own word for every number up to 99. Checked against Unicode's CLDR number spellings. */
const HINDI =
  "शून्य एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चौवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरेपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ इकसठ बासठ तिरेसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उनासी अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानबे बानबे तिरानबे चौरानबे पंचानबे छियानबे सत्तानबे अट्ठानबे निन्यानबे".split(
    " ",
  );

/** Largest amount spelled out: ₹1 lakh crore, beyond which paise stop being exact enough to trust. */
export const MAX_AMOUNT_IN_WORDS = 1_000_000_000_000;

/** A currency's names: [one, many] for the main unit and for its hundredth. */
type CurrencyWords = { main: [string, string]; part: [string, string] };

/** Currencies the document tools bill in, with the names used on a bill. */
export const CURRENCY_WORDS: Readonly<Record<string, CurrencyWords>> = {
  INR: { main: ["Rupee", "Rupees"], part: ["Paisa", "Paise"] },
  USD: { main: ["US Dollar", "US Dollars"], part: ["Cent", "Cents"] },
  EUR: { main: ["Euro", "Euros"], part: ["Cent", "Cents"] },
  GBP: {
    main: ["Pound Sterling", "Pounds Sterling"],
    part: ["Penny", "Pence"],
  },
  AED: { main: ["UAE Dirham", "UAE Dirhams"], part: ["Fils", "Fils"] },
  AUD: {
    main: ["Australian Dollar", "Australian Dollars"],
    part: ["Cent", "Cents"],
  },
  CAD: {
    main: ["Canadian Dollar", "Canadian Dollars"],
    part: ["Cent", "Cents"],
  },
  SGD: {
    main: ["Singapore Dollar", "Singapore Dollars"],
    part: ["Cent", "Cents"],
  },
};

type Scale = readonly (readonly [size: number, name: string])[];

const INDIAN_SCALE: Scale = [
  [10_000_000, "Crore"],
  [100_000, "Lakh"],
  [1000, "Thousand"],
];
const WESTERN_SCALE: Scale = [
  [1_000_000_000_000, "Trillion"],
  [1_000_000_000, "Billion"],
  [1_000_000, "Million"],
  [1000, "Thousand"],
];
const HINDI_SCALE: Scale = [
  [10_000_000, "करोड़"],
  [100_000, "लाख"],
  [1000, "हज़ार"],
  [100, "सौ"],
];

/** Spells a whole number below 1,000 in English. */
const belowThousand = (value: number): string => {
  const words: string[] = [];
  const hundreds = Math.floor(value / 100);
  const rest = value % 100;
  if (hundreds) words.push(ONES[hundreds], "Hundred");
  if (rest >= 20) {
    words.push(TENS[Math.floor(rest / 10)]);
    if (rest % 10) words.push(ONES[rest % 10]);
  } else if (rest) {
    words.push(ONES[rest]);
  }
  return words.join(" ");
};

/** Spells a whole number by splitting it into the units of a scale, largest first. */
const spell = (
  value: number,
  scale: Scale,
  small: (value: number) => string,
): string => {
  if (value === 0) return small(0);
  const words: string[] = [];
  let rest = value;
  for (const [size, name] of scale) {
    const count = Math.floor(rest / size);
    // A count can itself be large, as in "One Lakh Crore", so it goes through the same steps.
    if (count) words.push(spell(count, scale, small), name);
    rest %= size;
  }
  if (rest) words.push(small(rest));
  return words.join(" ");
};

/** Spells a whole number in English, in lakh and crore or in million and billion. */
export const numberToWords = (
  value: number,
  system: "indian" | "western" = "indian",
): string =>
  spell(value, system === "indian" ? INDIAN_SCALE : WESTERN_SCALE, (small) =>
    small === 0 ? ONES[0] : belowThousand(small),
  );

/** Spells a whole number in Hindi. */
export const numberToHindiWords = (value: number): string =>
  spell(value, HINDI_SCALE, (small) => HINDI[small]);

/** Splits an amount into whole units and hundredths, or undefined when it is negative or too large to spell. */
const splitAmount = (
  amount: number,
): { whole: number; part: number } | undefined => {
  const rounded = roundTo(amount);
  if (!(rounded >= 0 && rounded <= MAX_AMOUNT_IN_WORDS)) return undefined;
  const hundredths = Math.round(rounded * 100);
  return { whole: Math.floor(hundredths / 100), part: hundredths % 100 };
};

/** Writes an amount the way bills do, e.g. "Rupees One Lakh Twenty Thousand and Fifty Paise Only"; undefined if it can't be spelled. */
export const amountInWords = (
  amount: number,
  currency = "INR",
): string | undefined => {
  const split = splitAmount(amount);
  const names = CURRENCY_WORDS[currency];
  if (!split || !names) return undefined;
  const { whole, part } = split;
  const system = currency === "INR" ? "indian" : "western";
  const partWords =
    part > 0 &&
    `${numberToWords(part, system)} ${names.part[part === 1 ? 0 : 1]}`;
  if (whole === 0 && partWords) return `${partWords} Only`;
  const unit = names.main[whole === 1 ? 0 : 1];
  return [
    `${unit} ${numberToWords(whole, system)}`,
    partWords && `and ${partWords}`,
    "Only",
  ]
    .filter(Boolean)
    .join(" ");
};

/** Writes a rupee amount in Hindi, e.g. "एक लाख बीस हज़ार रुपये और पचास पैसे मात्र"; undefined if it can't be spelled. */
export const amountInHindiWords = (amount: number): string | undefined => {
  const split = splitAmount(amount);
  if (!split) return undefined;
  const { whole, part } = split;
  const partWords =
    part > 0 && `${numberToHindiWords(part)} ${part === 1 ? "पैसा" : "पैसे"}`;
  if (whole === 0 && partWords) return `${partWords} मात्र`;
  return [
    `${numberToHindiWords(whole)} ${whole === 1 ? "रुपया" : "रुपये"}`,
    partWords && `और ${partWords}`,
    "मात्र",
  ]
    .filter(Boolean)
    .join(" ");
};
