import { IBAN_FORMATS } from "./iban-formats";

/** Longest IBAN the standard allows. */
const MAX_LENGTH = 34;

const names = new Intl.DisplayNames("en", { type: "region" });

/** Returns the English name of a country, or its code when there is none. */
export const countryName = (code: string): string => {
  if (code === "XK") return "Kosovo";
  try {
    return names.of(code) ?? code;
  } catch {
    return code;
  }
};

/** Returns the length of an IBAN from a country, or nothing when the country has none. */
export const ibanLength = (country: string): number | undefined => {
  const format = IBAN_FORMATS[country];
  return format === undefined
    ? undefined
    : [...format.matchAll(/(\d+)[nac]/g)].reduce(
        (sum, [, count]) => sum + Number(count),
        4,
      );
};

/** Builds the pattern for the part after the check digits. */
const patternOf = (format: string): RegExp =>
  new RegExp(
    `^${[...format.matchAll(/(\d+)([nac])/g)]
      .map(
        ([, count, kind]) =>
          `${{ n: "\\d", a: "[A-Z]", c: "[A-Z\\d]" }[kind]}{${count}}`,
      )
      .join("")}$`,
  );

/** Takes out spaces, dashes and a leading "IBAN", and writes letters as capitals. */
export const cleanIban = (text: string): string =>
  text
    .toUpperCase()
    .replace(/[^\p{L}\p{N}]/gu, "")
    .replace(/^IBAN/, "");

/** Writes an IBAN in groups of four, the way it is printed. */
export const spacedIban = (iban: string): string =>
  iban.replace(/(.{4})(?=.)/g, "$1 ");

/** Works out the remainder that must be 1: the first four characters go last, and letters become 10 to 35. */
export const ibanRemainder = (iban: string): number =>
  [...(iban.slice(4) + iban.slice(0, 4))].reduce((rest, character) => {
    const value = parseInt(character, 36);
    return (rest * (value > 9 ? 100 : 10) + value) % 97;
  }, 0);

export type IbanCheck = {
  /** Spaced in fours when it could be read as one, otherwise as typed. */
  iban: string;
  valid: boolean;
  country?: string;
  /** The parts of a valid IBAN. */
  parts?: { checkDigits: string; bankCode: string; account: string };
  /** What is wrong, in plain words. */
  problem?: string;
};

/** Says "1 character" or "2 characters". */
const characters = (count: number): string =>
  `${count} ${count === 1 ? "character" : "characters"}`;

/** Finds the first thing that is wrong with an IBAN. */
const findProblem = (iban: string): string | undefined => {
  const code = iban.slice(0, 2);
  const format = IBAN_FORMATS[code];
  const length = ibanLength(code);
  if (/[^A-Z\d]/.test(iban))
    return "An IBAN has only letters A to Z and digits";
  if (/^\d/.test(iban))
    return "An IBAN starts with two letters for the country, such as DE or FR";
  if (format === undefined || length === undefined)
    return /^(US|CA|AU|NZ|IN|SG|JP|CN|HK|ZA)/.test(iban) &&
      iban.length <= MAX_LENGTH
      ? `Banks in ${countryName(code)} don't use IBANs. Ask for the account number and the SWIFT code`
      : `No country with IBANs has the code ${code}`;
  const country = countryName(code);
  if (iban.length !== length)
    return `This has ${characters(iban.length)}. An IBAN from ${country} has ${length}, so ${
      iban.length < length
        ? `${length - iban.length} ${length - iban.length === 1 ? "is" : "are"} missing`
        : `${iban.length - length} ${iban.length - length === 1 ? "is" : "are"} too many`
    }`;
  if (!/^\d\d$/.test(iban.slice(2, 4)))
    return `The third and fourth characters must be digits, not ${iban.slice(2, 4)}`;
  if (!patternOf(format).test(iban.slice(4)))
    return /[OI]/.test(iban.slice(4))
      ? `A letter stands where ${country} has a digit. Look for O instead of 0, or I instead of 1`
      : `Letters and digits aren't where an IBAN from ${country} has them`;
  if (ibanRemainder(iban) !== 1)
    return "The check digits don't match. A character is wrong, or two are swapped";
  return undefined;
};

/** Checks the country, length, pattern and check digits of an IBAN. */
export const checkIban = (text: string): IbanCheck => {
  const iban = cleanIban(text);
  const problem = findProblem(iban);
  const known = IBAN_FORMATS[iban.slice(0, 2)] !== undefined;
  const place = / @(\d+)\+(\d+)$/.exec(IBAN_FORMATS[iban.slice(0, 2)] ?? "");
  const start = 4 + Number(place?.[1] ?? 0);
  return {
    iban: /^[A-Z]{2}/.test(iban) ? spacedIban(iban) : text.trim(),
    valid: problem === undefined,
    country: known ? countryName(iban.slice(0, 2)) : undefined,
    parts:
      problem === undefined
        ? {
            checkDigits: iban.slice(2, 4),
            bankCode: place ? iban.slice(start, start + Number(place[2])) : "",
            account: iban.slice(4),
          }
        : undefined,
    problem,
  };
};
