import { toBase64, toHex } from "../_kit/bytes";
import { randomBytes, randomString } from "../_kit/random";

export type CharacterSet = "upper" | "lower" | "digits" | "symbols";
export type KeyFormat = "hex" | "base64" | "base64url";

export const CHARACTER_SETS: Record<CharacterSet, string> = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  digits: "0123456789",
  symbols: "!#$%&()*+,-./:;<=>?@[]^_{|}~",
};

export const MAX_LENGTH = 4096;
export const MAX_COUNT = 1000;

/** Characters that are easy to mix up when read or typed by hand. */
const LOOK_ALIKES = new Set("0Oo1lI|");

/** Builds the list of distinct characters to choose from. */
export const buildAlphabet = (
  sets: readonly CharacterSet[],
  extra: string,
  skipLookAlikes: boolean,
): string[] => {
  const characters = new Set([
    ...sets.flatMap((set) => [...CHARACTER_SETS[set]]),
    ...extra.replace(/\s/g, ""),
  ]);
  return [...characters].filter(
    (char) => !skipLookAlikes || !LOOK_ALIKES.has(char),
  );
};

/** Makes several random strings from an alphabet. */
export const generateStrings = (
  alphabet: readonly string[],
  length: number,
  count: number,
): string[] =>
  Array.from({ length: Math.min(count, MAX_COUNT) }, () =>
    randomString(alphabet, Math.min(length, MAX_LENGTH)),
  );

/** Makes several secret keys of a number of random bytes. */
export const generateKeys = (
  bytes: number,
  format: KeyFormat,
  count: number,
): string[] =>
  Array.from({ length: Math.min(count, MAX_COUNT) }, () => {
    const key = randomBytes(Math.min(bytes, MAX_LENGTH));
    if (format === "hex") return toHex(key);
    return format === "base64"
      ? toBase64(key)
      : toBase64(key, { urlSafe: true, padding: false });
  });

/** Returns how unpredictable a string is, in bits, rounded down. */
export const entropyBits = (alphabetSize: number, length: number): number =>
  alphabetSize > 1 ? Math.floor(Math.log2(alphabetSize) * length + 1e-9) : 0;

/** Says in plain words what a number of bits is good for. */
export const describeStrength = (bits: number): string => {
  if (bits < 64) return "fine for test data and short codes, not for secrets";
  if (bits < 112) return "fine for passwords, short of what keys should have";
  return "strong enough for keys and tokens";
};
