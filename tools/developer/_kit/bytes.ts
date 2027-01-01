import { failure, success, type Result } from "./result";

/** Bytes backed by a plain ArrayBuffer, which is what Web Crypto and Blob accept. */
export type Bytes = Uint8Array<ArrayBuffer>;

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
/** Bytes converted per step; a multiple of 3 so each Base64 piece joins without padding. */
const CHUNK = 0x8000 - (0x8000 % 3);

/** Encodes text as UTF-8 bytes. */
export const utf8Encode = (text: string): Bytes =>
  new Uint8Array(new TextEncoder().encode(text));

/** Decodes UTF-8 bytes, or returns null when they aren't valid UTF-8. */
export const utf8Decode = (bytes: Uint8Array): string | null => {
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
      bytes,
    );
  } catch {
    return null;
  }
};

/** Joins byte arrays end to end. */
export const concatBytes = (...parts: readonly Uint8Array[]): Bytes => {
  const joined = new Uint8Array(
    parts.reduce((sum, part) => sum + part.length, 0),
  );
  let offset = 0;
  for (const part of parts) {
    joined.set(part, offset);
    offset += part.length;
  }
  return joined;
};

/** Encodes bytes as Base64, optionally with the URL-safe alphabet and without padding. */
export const toBase64 = (
  bytes: Uint8Array,
  { urlSafe = false, padding = true } = {},
): string => {
  const pieces: string[] = [];
  for (let i = 0; i < bytes.length; i += CHUNK) {
    pieces.push(btoa(String.fromCharCode(...bytes.subarray(i, i + CHUNK))));
  }
  let encoded = pieces.join("");
  if (urlSafe) encoded = encoded.replaceAll("+", "-").replaceAll("/", "_");
  return padding ? encoded : encoded.replace(/=+$/, "");
};

/** Decodes standard or URL-safe Base64, ignoring line breaks and missing padding. */
export const fromBase64 = (text: string): Result<Bytes> => {
  const clean = text.replace(/\s+/g, "");
  const body = clean.replace(/=+$/, "");
  const bad = /[^A-Za-z0-9+/_-]/u.exec(body);
  if (bad) {
    return failure(
      bad[0] === "="
        ? "There is a = in the middle. Padding is only allowed at the end, so this may be several Base64 values joined together."
        : `"${bad[0]}" isn't a Base64 character (character ${bad.index + 1}, not counting spaces).`,
    );
  }
  if (body.length % 4 === 1) {
    return failure(
      "The length isn't possible for Base64. Some characters are missing, or there is one too many.",
    );
  }
  const binary = atob(body.replaceAll("-", "+").replaceAll("_", "/"));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return success(bytes);
};

/** Writes bytes as lowercase hex pairs with an optional separator. */
export const toHex = (bytes: Uint8Array, separator = ""): string =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    separator,
  );

/** Reads hex, allowing spaces, commas, colons, dashes, 0x and \x prefixes. */
export const fromHex = (text: string): Result<Bytes> => {
  const digits = text
    // A single digit with its own prefix is a whole byte: 0x9 is 09.
    .replace(/(?:0x|\\x)([\da-f])(?![\da-fx])/gi, "0$1")
    .replace(/0x|\\x/gi, "")
    .replace(/[\s,:;-]+/g, "");
  const bad = /[^0-9a-f]/iu.exec(digits);
  if (bad) return failure(`"${bad[0]}" isn't a hex digit (0–9 and a–f).`);
  if (digits.length % 2)
    return failure(
      "There is an odd number of hex digits. Every byte needs two, so one is missing or extra.",
    );
  const bytes = new Uint8Array(digits.length / 2);
  for (let i = 0; i < bytes.length; i++)
    bytes[i] = Number.parseInt(digits.slice(i * 2, i * 2 + 2), 16);
  return success(bytes);
};

/** Encodes bytes as RFC 4648 Base32 with padding. */
export const toBase32 = (bytes: Uint8Array): string => {
  let output = "";
  let buffer = 0;
  let bits = 0;
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      output += BASE32_ALPHABET[(buffer >> bits) & 31];
    }
    buffer &= (1 << bits) - 1;
  }
  if (bits) output += BASE32_ALPHABET[(buffer << (5 - bits)) & 31];
  return output.padEnd(Math.ceil(output.length / 8) * 8, "=");
};

/** Decodes RFC 4648 Base32, ignoring case, spaces, dashes and missing padding. */
export const fromBase32 = (text: string): Result<Bytes> => {
  const clean = text
    .toUpperCase()
    .replace(/[\s-]+/g, "")
    .replace(/=+$/, "");
  const bad = /[^A-Z2-7]/u.exec(clean);
  if (bad)
    return failure(
      `"${bad[0]}" isn't a Base32 character. Base32 uses A–Z and 2–7 only.`,
    );
  if ([1, 3, 6].includes(clean.length % 8))
    return failure(
      "The length isn't possible for Base32. Some characters are missing.",
    );
  const bytes: number[] = [];
  let buffer = 0;
  let bits = 0;
  for (const char of clean) {
    buffer = (buffer << 5) | BASE32_ALPHABET.indexOf(char);
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >> bits) & 255);
    }
    buffer &= (1 << bits) - 1;
  }
  return success(new Uint8Array(bytes));
};
