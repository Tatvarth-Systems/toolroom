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
