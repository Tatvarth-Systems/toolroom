import { md5 } from "@noble/hashes/legacy.js";
import { sha256, sha512 } from "@noble/hashes/sha2.js";

import { concatBytes, utf8Encode } from "@/tools/developer/_kit/bytes";

/** Alphabet of the crypt() family; it isn't the usual Base64 order. */
export const CRYPT_ALPHABET =
  "./0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

/** Writes three bytes, highest first, as up to four characters, lowest six bits first. */
const encodeTriple = (
  [high, middle, low]: readonly number[],
  characters: number,
): string => {
  let value = (high << 16) | (middle << 8) | low;
  let text = "";
  for (let i = 0; i < characters; i++) {
    text += CRYPT_ALPHABET[value & 63];
    value >>= 6;
  }
  return text;
};

/** Repeats bytes until they fill a length. */
const fill = (source: Uint8Array, length: number): Uint8Array =>
  Uint8Array.from({ length }, (_, index) => source[index % source.length]);

/** Hashes with the MD5-based crypt of Unix ("$1$") or its Apache variant ("$apr1$"). */
export const md5Crypt = (
  password: string,
  salt: string,
  magic: "$1$" | "$apr1$",
): string => {
  const key = utf8Encode(password);
  const saltBytes = utf8Encode(salt.slice(0, 8));
  const inner = md5(concatBytes(key, saltBytes, key));
  const parts = [key, utf8Encode(magic), saltBytes, fill(inner, key.length)];
  for (let bits = key.length; bits; bits >>= 1)
    parts.push(bits & 1 ? new Uint8Array(1) : key.subarray(0, 1));
  let digest = md5(concatBytes(...parts));
  for (let round = 0; round < 1000; round++)
    digest = md5(
      concatBytes(
        round & 1 ? key : digest,
        round % 3 ? saltBytes : new Uint8Array(),
        round % 7 ? key : new Uint8Array(),
        round & 1 ? digest : key,
      ),
    );
  const order = [
    [0, 6, 12],
    [1, 7, 13],
    [2, 8, 14],
    [3, 9, 15],
    [4, 10, 5],
  ];
  return `${magic}${salt.slice(0, 8)}$${order
    .map((triple) =>
      encodeTriple(
        triple.map((index) => digest[index]),
        4,
      ),
    )
    .join("")}${encodeTriple([0, 0, digest[11]], 2)}`;
};

const DEFAULT_ROUNDS = 5000;

/** Order in which SHA-crypt writes its digest bytes; the last group is shorter. */
const shaOrder = (size: 32 | 64): number[][] => {
  const third = Math.floor(size / 3);
  return Array.from({ length: third }, (_, index) => {
    const triple = [index, index + third, index + 2 * third];
    // The starting column moves by one with every row, in opposite ways for the two sizes.
    const shift = size === 64 ? index % 3 : (3 - (index % 3)) % 3;
    return [...triple.slice(shift), ...triple.slice(0, shift)];
  });
};

/** Hashes with SHA-256 crypt ("$5$") or SHA-512 crypt ("$6$"), as Linux does for its accounts. */
export const shaCrypt = (
  password: string,
  salt: string,
  magic: "$5$" | "$6$",
  rounds?: number,
): string => {
  const hash = magic === "$5$" ? sha256 : sha512;
  const size = magic === "$5$" ? 32 : 64;
  const key = utf8Encode(password);
  const usedSalt = salt.slice(0, 16);
  const saltBytes = utf8Encode(usedSalt);
  const inner = hash(concatBytes(key, saltBytes, key));
  const parts: Uint8Array[] = [key, saltBytes, fill(inner, key.length)];
  for (let bits = key.length; bits; bits >>= 1)
    parts.push(bits & 1 ? inner : key);
  let digest = hash(concatBytes(...parts));
  const p = fill(
    hash(concatBytes(...Array.from({ length: key.length }, () => key))),
    key.length,
  );
  const s = fill(
    hash(
      concatBytes(...Array.from({ length: 16 + digest[0] }, () => saltBytes)),
    ),
    saltBytes.length,
  );
  const none = new Uint8Array();
  const count = Math.min(Math.max(rounds ?? DEFAULT_ROUNDS, 1000), 999_999_999);
  for (let round = 0; round < count; round++)
    digest = hash(
      concatBytes(
        round & 1 ? p : digest,
        round % 3 ? s : none,
        round % 7 ? p : none,
        round & 1 ? digest : p,
      ),
    );
  const body = shaOrder(size)
    .map((triple) =>
      encodeTriple(
        triple.map((index) => digest[index]),
        4,
      ),
    )
    .join("");
  const tail =
    size === 32
      ? encodeTriple([0, digest[31], digest[30]], 3)
      : encodeTriple([0, 0, digest[63]], 2);
  return `${magic}${rounds === undefined ? "" : `rounds=${count}$`}${usedSalt}$${body}${tail}`;
};
