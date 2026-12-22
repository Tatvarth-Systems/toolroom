import { randomString } from "@/tools/developer/_kit/random";

export const MIN_LENGTH = 4;
export const MAX_LENGTH = 12;
export const MAX_COUNT = 100;

const DIGITS = [..."0123456789"];
/** Straight lines and corners on a phone or cash machine keypad. */
const KEYPAD_SHAPES = [
  "2580",
  "0852",
  "1470",
  "0741",
  "3690",
  "0963",
  "1379",
  "1397",
  "7931",
  "9731",
  "3179",
  "1793",
  "2468",
  "8642",
  "1357",
  "9753",
  "7531",
  "1590",
  "1595",
  "3575",
  "147258",
  "258369",
  "147369",
  "159357",
  "357159",
  "123654",
  "789456",
  "456789",
  "147852",
  "741852",
  "963852",
  "14789632",
  "147258369",
  "741852963",
];
/** Popular choices that no rule below catches. */
const POPULAR = new Set([
  "1004",
  "4200",
  "6969",
  "0070",
  "0007",
  "5683",
  "520131",
  "112358",
  "314159",
  "271828",
]);

/** Returns whether two digits can be a month. */
const isMonth = (text: string): boolean => {
  const month = Number(text);
  return month >= 1 && month <= 12;
};

/** Returns whether two digits can be a day of the month. */
const isDay = (text: string): boolean => {
  const day = Number(text);
  return day >= 1 && day <= 31;
};

/** Returns whether four digits look like a year somebody would remember. */
const isYear = (text: string): boolean => /^(?:19\d\d|20[0-4]\d)$/.test(text);

/** Returns whether a pair and a pair can be a day and a month, in either order. */
const isDayAndMonth = (a: string, b: string): boolean =>
  (isDay(a) && isMonth(b)) || (isMonth(a) && isDay(b));

/** Returns whether a PIN can be read as a date, in any usual order. */
const isDate = (pin: string): boolean => {
  const pairs: string[] = pin.match(/\d\d/g) ?? [];
  if (pin.length === 4) return isDayAndMonth(pairs[0], pairs[1]);
  if (pin.length === 6)
    return (
      isDayAndMonth(pairs[0], pairs[1]) ||
      isDayAndMonth(pairs[1], pairs[2]) ||
      (isMonth(pairs[0]) && isYear(pin.slice(2))) ||
      (isYear(pin.slice(0, 4)) && isMonth(pairs[2]))
    );
  if (pin.length === 8)
    return (
      (isDayAndMonth(pairs[0], pairs[1]) && isYear(pin.slice(4))) ||
      (isYear(pin.slice(0, 4)) && isDayAndMonth(pairs[2], pairs[3]))
    );
  return false;
};

/** Returns whether each digit follows the last by the same step, counting 9 and 0 as neighbours. */
const isRun = (pin: string): boolean =>
  [1, 9].some((step) =>
    [...pin].every(
      (digit, index) =>
        index === 0 || (Number(pin[index - 1]) + step) % 10 === Number(digit),
    ),
  );

/** Says why a PIN is easy to guess; an empty list means none of the usual patterns fit. */
export const pinProblems = (pin: string): string[] => {
  const problems: string[] = [];
  const distinct = new Set(pin).size;
  if (distinct === 1) return ["It is one digit repeated."];
  if (isRun(pin)) return ["It counts up or down."];
  if (/^(\d+)\1+$/.test(pin))
    problems.push("It repeats the same group of digits.");
  else if (distinct === 2) problems.push("It uses only two different digits.");
  if (/(\d)\1\1/.test(pin) && distinct > 2)
    problems.push("The same digit comes three times in a row.");
  if (pin === [...pin].reverse().join(""))
    problems.push("It reads the same backwards.");
  if (pin.length === 4 && isYear(pin))
    problems.push("It looks like a year, such as a birth year.");
  if (isDate(pin))
    problems.push("It can be read as a date, such as a birthday.");
  if (KEYPAD_SHAPES.includes(pin))
    problems.push("It follows a simple shape on the keypad.");
  if (POPULAR.has(pin)) problems.push("It is a well-known favourite.");
  return problems;
};

/** Makes one PIN, drawing again while it fits a pattern when asked to avoid them. */
export const generatePin = (length: number, avoidPatterns: boolean): string => {
  for (;;) {
    const pin = randomString(DIGITS, length);
    if (!avoidPatterns || !pinProblems(pin).length) return pin;
  }
};

/** Makes several different PINs. */
export const generatePins = (
  length: number,
  count: number,
  avoidPatterns: boolean,
): string[] => {
  const pins = new Set<string>();
  while (pins.size < count) pins.add(generatePin(length, avoidPatterns));
  return [...pins];
};
