/** Multiplies digits by weights and adds up; digits beyond the weights are left out. */
const weigh = (digits: string, weights: readonly number[]): number =>
  weights.reduce((sum, weight, index) => sum + weight * +digits[index], 0);

/** Counts down from one number to another, e.g. 8 to 2. */
const down = (from: number, to: number): number[] =>
  Array.from({ length: from - to + 1 }, (_, index) => from - index);

/** Checks digits with the Luhn sum, which bank cards use too. */
const luhn = (digits: string): boolean =>
  [...digits].reverse().reduce((sum, digit, index) => {
    const value = +digit * (index % 2 ? 2 : 1);
    return sum + (value > 9 ? value - 9 : value);
  }, 0) %
    10 ===
  0;

/** Checks digits with ISO 7064 MOD 11,10. */
const mod1110 = (digits: string): boolean => {
  const product = [...digits.slice(0, -1)].reduce(
    (rest, digit) => (((rest + +digit) % 10 || 10) * 2) % 11,
    10,
  );
  return (11 - product) % 10 === +digits.slice(-1);
};

/** Works out a weighted sum over 11 and, when that gives 10, tries a second set of weights. */
const twoRounds = (
  digits: string,
  first: readonly number[],
  second: readonly number[],
): number => {
  const rest = weigh(digits, first) % 11;
  return rest === 10 ? (weigh(digits, second) % 11) % 10 : rest;
};

const SPANISH_LETTERS = "TRWAGMYFPDXBNJZSQVHLCKE";
const IRISH_LETTERS = "WABCDEFGHIJKLMNOPQRSTUV";

/** Checks the last character of a Spanish number, which works differently for people and companies. */
const spain = (number: string): boolean => {
  const last = number[8];
  const personal = /^[XYZ\d]\d{7}[A-Z]$/.test(number);
  if (personal || /^[KLM]/.test(number)) {
    const digits = number
      .slice(0, 8)
      .replace(/^[XYZ]/, (letter) => String("XYZ".indexOf(letter)))
      .replace(/^[KLM]/, "");
    return SPANISH_LETTERS[+digits % 23] === last;
  }
  if (!/^[A-HJNP-SUVW]/.test(number)) return false;
  const sum = [...number.slice(1, 8)].reduce((total, digit, index) => {
    const value = +digit * (index % 2 ? 1 : 2);
    return total + (value > 9 ? value - 9 : value);
  }, 0);
  const check = (10 - (sum % 10)) % 10;
  return last === String(check) || last === "JABCDEFGHI"[check];
};

/** Checks the letter of an Irish number, in the current form and the one used until 2013. */
const ireland = (number: string): boolean => {
  const old = /^(\d)[A-Z+*](\d{5})([A-W])$/.exec(number);
  if (old)
    return (
      IRISH_LETTERS[weigh(`0${old[2]}${old[1]}`, down(8, 2)) % 23] === old[3]
    );
  const extra = number[8] ? IRISH_LETTERS.indexOf(number[8]) : 0;
  return (
    IRISH_LETTERS[(weigh(number, down(8, 2)) + 9 * extra) % 23] === number[7]
  );
};

/** Checks a Dutch number: those given to sole traders since 2020 use another sum than the older ones. */
const netherlands = (number: string): boolean => {
  const digits = number.slice(0, 9);
  if (weigh(digits, down(9, 2)) % 11 === +digits[8]) return true;
  const converted = [...`NL${number}`]
    .map((character) => parseInt(character, 36))
    .join("");
  return BigInt(converted) % BigInt(97) === BigInt(1);
};

/** Checks a Bulgarian number; ten digits belong to a person, a foreigner or another kind of holder. */
const bulgaria = (number: string): boolean => {
  if (number.length === 9)
    return (
      twoRounds(number, [1, 2, 3, 4, 5, 6, 7, 8], [3, 4, 5, 6, 7, 8, 9, 10]) ===
      +number[8]
    );
  const last = +number[9];
  return (
    (weigh(number, [2, 4, 8, 5, 10, 9, 7, 3, 6]) % 11) % 10 === last ||
    weigh(number, [21, 19, 17, 13, 11, 9, 7, 3, 1]) % 10 === last ||
    (11 - (weigh(number, [4, 3, 2, 7, 6, 5, 4, 3, 2]) % 11)) % 11 === last
  );
};

/** Works out the letter of a number from Cyprus. */
const cyprus = (number: string): boolean => {
  const values = [1, 0, 5, 7, 9, 13, 15, 17, 19, 21];
  const sum = [...number.slice(0, 8)].reduce(
    (total, digit, index) => total + (index % 2 ? +digit : values[+digit]),
    0,
  );
  return String.fromCharCode(65 + (sum % 26)) === number[8];
};

/** Checks a Northern Irish number, which has the British form. */
const northernIreland = (number: string): boolean => {
  if (!/^\d/.test(number)) return true;
  const sum = weigh(number, down(8, 2)) + +number.slice(7, 9);
  return sum % 97 === 0 || (sum + 55) % 97 === 0;
};

/**
 * Checks the digits of a number whose format is right already. Undefined means that this kind of
 * number has no check that is made public, so only its format can be judged.
 */
export const CHECKS: Readonly<
  Record<string, (number: string) => boolean | undefined>
> = {
  AT: (number) => {
    const sum = [...number.slice(1, 8)].reduce((total, digit, index) => {
      const value = +digit * (index % 2 ? 2 : 1);
      return total + (value > 9 ? value - 9 : value);
    }, 4);
    return (10 - (sum % 10)) % 10 === +number[8];
  },
  BE: (number) => 97 - (+number.slice(0, 8) % 97) === +number.slice(8),
  BG: bulgaria,
  CY: cyprus,
  CZ: (number) =>
    number.length === 8
      ? ((11 - (weigh(number, down(8, 2)) % 11)) % 10 || 0) === +number[7] ||
        (weigh(number, down(8, 2)) % 11 === 1 && number[7] === "0")
      : undefined,
  DE: mod1110,
  DK: (number) => weigh(number, [2, 7, 6, 5, 4, 3, 2, 1]) % 11 === 0,
  EE: (number) => weigh(number, [3, 7, 1, 3, 7, 1, 3, 7, 1]) % 10 === 0,
  EL: (number) =>
    (weigh(number, [256, 128, 64, 32, 16, 8, 4, 2]) % 11) % 10 === +number[8],
  ES: spain,
  FI: (number) => weigh(number, [7, 9, 10, 5, 8, 4, 2, 1]) % 11 === 0,
  FR: (number) => {
    const company = number.slice(2);
    // Numbers from Monaco start with 000 and don't follow the French sum.
    if (!company.startsWith("000") && !luhn(company)) return false;
    return /^\d\d/.test(number)
      ? (12 + 3 * (+company % 97)) % 97 === +number.slice(0, 2)
      : undefined;
  },
  HR: mod1110,
  HU: (number) => weigh(number, [9, 7, 3, 1, 9, 7, 3, 1]) % 10 === 0,
  IE: ireland,
  // Digits 8 to 10 name the tax office of a province.
  IT: (number) =>
    /^\d{7}(0(?!00)\d\d|100|120|121|888|999)/.test(number) && luhn(number),
  LT: (number) =>
    number.length === 9
      ? twoRounds(
          number,
          [1, 2, 3, 4, 5, 6, 7, 8],
          [3, 4, 5, 6, 7, 8, 9, 1],
        ) === +number[8]
      : twoRounds(
          number,
          [1, 2, 3, 4, 5, 6, 7, 8, 9, 1, 2],
          [3, 4, 5, 6, 7, 8, 9, 1, 2, 3, 4],
        ) === +number[11],
  LU: (number) => +number.slice(0, 6) % 89 === +number.slice(6),
  LV: (number) =>
    // Below 4 it is the personal code of a sole trader.
    number[0] < "4"
      ? undefined
      : weigh(number, [9, 1, 4, 8, 3, 10, 2, 5, 7, 6, 1]) % 11 === 3,
  MT: (number) => weigh(number, [3, 4, 6, 7, 8, 9, 10, 1]) % 37 === 0,
  NL: netherlands,
  PL: (number) =>
    weigh(number, [6, 5, 7, 2, 3, 4, 5, 6, 7]) % 11 === +number[9],
  PT: (number) =>
    ((11 - (weigh(number, down(9, 2)) % 11)) % 11) % 10 === +number[8],
  RO: (number) => {
    const digits = number.padStart(10, "0");
    return (
      ((10 * weigh(digits, [7, 5, 3, 2, 1, 7, 5, 3, 2])) % 11) % 10 ===
      +digits[9]
    );
  },
  SE: (number) => luhn(number.slice(0, 10)),
  SI: (number) => {
    const check = 11 - (weigh(number, down(8, 2)) % 11);
    return check < 11 && check % 10 === +number[7];
  },
  SK: (number) =>
    /^\d\d[2-47-9]/.test(number) && BigInt(number) % BigInt(11) === BigInt(0),
  XI: northernIreland,
};
