import { randomString } from "@/tools/developer/_kit/random";

export type CharacterSet = "upper" | "lower" | "digits" | "symbols";

export type PasswordOptions = {
  length: number;
  sets: readonly CharacterSet[];
  /** Uses only the symbols that nearly every website accepts. */
  commonSymbols: boolean;
  skipLookAlikes: boolean;
  /** Characters the visitor doesn't want, e.g. ones a site rejects. */
  exclude: string;
};

export const MIN_LENGTH = 8;
export const MAX_LENGTH = 64;
export const MAX_COUNT = 100;

const LOOK_ALIKES = "0Oo1lI|";
export const COMMON_SYMBOLS = "!@#$%*-_";

const SETS: Record<CharacterSet, string> = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  digits: "0123456789",
  symbols: "!#$%&()*+,-./:;<=>?@[]^_{|}~",
};

/** Lists the characters left in each chosen set; sets with nothing left are dropped. */
export const characterPools = ({
  sets,
  commonSymbols,
  skipLookAlikes,
  exclude,
}: PasswordOptions): string[] => {
  const left = new Set([...exclude, ...(skipLookAlikes ? LOOK_ALIKES : "")]);
  return sets
    .map((set) =>
      [...(set === "symbols" && commonSymbols ? COMMON_SYMBOLS : SETS[set])]
        .filter((char) => !left.has(char))
        .join(""),
    )
    .filter(Boolean);
};

/** Returns the share of random strings that hold at least one character of every pool. */
const shareWithEveryPool = (
  sizes: readonly number[],
  length: number,
): number => {
  const total = sizes.reduce((sum, size) => sum + size, 0);
  let share = 0;
  // Inclusion and exclusion over every group of pools that could be missing.
  for (let mask = 0; mask < 1 << sizes.length; mask++) {
    let missing = 0;
    let sign = 1;
    sizes.forEach((size, index) => {
      if (mask & (1 << index)) {
        missing += size;
        sign = -sign;
      }
    });
    share += sign * ((total - missing) / total) ** length;
  }
  return share;
};

/** Returns the strength in bits, allowing for the rule that every chosen kind must appear. */
export const passwordBits = (options: PasswordOptions): number => {
  const sizes = characterPools(options).map((pool) => pool.length);
  const total = sizes.reduce((sum, size) => sum + size, 0);
  if (total < 2) return 0;
  return Math.floor(
    options.length * Math.log2(total) +
      Math.log2(shareWithEveryPool(sizes, options.length)) +
      1e-9,
  );
};

/** Makes one password that holds at least one character of every chosen kind. */
export const generatePassword = (options: PasswordOptions): string => {
  const pools = characterPools(options);
  if (!pools.length) return "";
  const alphabet = [...pools.join("")];
  // Drawing again until all kinds appear keeps every valid password equally likely.
  // Placing one of each kind by hand would not.
  for (;;) {
    const password = randomString(alphabet, options.length);
    if (
      pools.every((pool) => [...password].some((char) => pool.includes(char)))
    )
      return password;
  }
};

/** Makes several passwords with the same rules. */
export const generatePasswords = (
  options: PasswordOptions,
  count: number,
): string[] => Array.from({ length: count }, () => generatePassword(options));
