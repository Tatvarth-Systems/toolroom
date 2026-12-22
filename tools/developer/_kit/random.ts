import type { Bytes } from "./bytes";

/** Returns random bytes from the browser's cryptographic generator. */
export const randomBytes = (length: number): Bytes => {
  const bytes = new Uint8Array(length);
  // Browsers refuse to fill more than 65,536 bytes in one call.
  for (let i = 0; i < length; i += 65_536)
    crypto.getRandomValues(bytes.subarray(i, i + 65_536));
  return bytes;
};

/** Picks random characters from an alphabet, each equally likely. */
export const randomString = (
  alphabet: readonly string[],
  length: number,
): string => {
  if (!alphabet.length) return "";
  // Values past the last full multiple are thrown away; keeping them would favour the first characters.
  const limit = 2 ** 32 - (2 ** 32 % alphabet.length);
  let output = "";
  let count = 0;
  while (count < length) {
    const values = new Uint32Array(
      randomBytes(Math.min(length - count, 8192) * 4).buffer,
    );
    for (const value of values) {
      if (value >= limit) continue;
      output += alphabet[value % alphabet.length];
      count++;
    }
  }
  return output;
};

/** Returns a whole number from 0 up to, but not including, `max`, each equally likely. */
export const randomIndex = (max: number): number => {
  if (max <= 1) return 0;
  // Values past the last full multiple are thrown away so no number is favoured.
  const limit = 2 ** 32 - (2 ** 32 % max);
  const value = new Uint32Array(1);
  do crypto.getRandomValues(value);
  while (value[0] >= limit);
  return value[0] % max;
};

/** Returns the items in a random order, every order equally likely (Fisher–Yates). */
export const shuffle = <T>(
  items: readonly T[],
  pick: (max: number) => number = randomIndex,
): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = pick(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};
