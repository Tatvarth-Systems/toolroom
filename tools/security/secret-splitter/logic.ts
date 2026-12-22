import { crc32 } from "@/tools/data/_table/zip";
import {
  concatBytes,
  fromBase32,
  toBase32,
  utf8Decode,
  utf8Encode,
} from "@/tools/developer/_kit/bytes";
import { randomBytes } from "@/tools/developer/_kit/random";
import { failure, success, type Result } from "@/tools/developer/_kit/result";

/*
 * Shamir's secret sharing over GF(2^8), byte by byte, with the field used by AES.
 *
 * What is split:  2 bytes length, the secret in UTF-8, zeros up to a multiple of 16, 4 bytes CRC-32.
 * One share:      2 bytes set number, 1 byte shares needed, 1 byte share number, the data, 4 bytes CRC-32,
 *                 written as "TRS1-" and Base32 in groups of four.
 * The checksum inside the split part proves the result; the one on the share finds typing mistakes.
 */
export const MOST_SHARES = 10;
export const MOST_BYTES = 500;
const PREFIX = "TRS1";
/** The generator polynomial of the field, x^8 + x^4 + x^3 + x + 1. */
const FIELD = 0x11b;

const EXP = new Uint8Array(510);
const LOG = new Uint8Array(256);
for (let i = 0, value = 1; i < 255; i++) {
  EXP[i] = value;
  EXP[i + 255] = value;
  LOG[value] = i;
  // Multiplies by 3, which reaches every number of the field except 0.
  value ^= value << 1;
  if (value > 255) value ^= FIELD;
}

/** Multiplies two numbers of the field. */
const multiply = (a: number, b: number): number =>
  a && b ? EXP[LOG[a] + LOG[b]] : 0;

/** Divides two numbers of the field; the second is never 0. */
const divide = (a: number, b: number): number =>
  a ? EXP[LOG[a] + 255 - LOG[b]] : 0;

/** Writes a CRC-32 as 4 bytes. */
const checksum = (bytes: Uint8Array): Uint8Array => {
  const sum = new Uint8Array(4);
  new DataView(sum.buffer).setUint32(0, crc32(bytes));
  return sum;
};

/** Returns whether bytes end with the right CRC-32 of the rest. */
const isIntact = (bytes: Uint8Array): boolean =>
  checksum(bytes.subarray(0, -4)).every(
    (byte, index) => byte === bytes[bytes.length - 4 + index],
  );

/** Splits a secret into shares, any `needed` of which bring it back. */
export const splitSecret = (
  secret: string,
  count: number,
  needed: number,
): Result<string[]> => {
  const bytes = utf8Encode(secret);
  if (!bytes.length) return failure("Enter the secret first.");
  if (bytes.length > MOST_BYTES)
    return failure(
      `The secret has ${bytes.length} bytes and at most ${MOST_BYTES} fit on a share. Encrypt the text or file with a password and split the password instead.`,
    );
  if (needed < 2 || needed > count || count > MOST_SHARES)
    return failure("That number of shares isn't possible.");
  const body = new Uint8Array(Math.ceil((bytes.length + 2) / 16) * 16);
  new DataView(body.buffer).setUint16(0, bytes.length);
  body.set(bytes, 2);
  const data = concatBytes(body, checksum(body));
  const set = randomBytes(2);
  // One random polynomial per byte. The secret byte is its value at 0, a share its value at the share's number.
  const random = randomBytes(data.length * (needed - 1));
  return success(
    Array.from({ length: count }, (_, index) => {
      const x = index + 1;
      const share = data.map((byte, position) => {
        let sum = 0;
        for (let power = needed - 2; power >= 0; power--)
          sum = multiply(sum ^ random[position * (needed - 1) + power], x);
        return sum ^ byte;
      });
      const bare = concatBytes(set, Uint8Array.of(needed, x), share);
      const text = toBase32(concatBytes(bare, checksum(bare))).replace(
        /=+$/,
        "",
      );
      return `${PREFIX}-${text.replace(/(.{4})(?=.)/g, "$1-")}`;
    }),
  );
};

export type Share = {
  set: string;
  needed: number;
  number: number;
  data: Uint8Array;
};

/** Reads one share as typed, forgiving digits that Base32 doesn't use. */
const readShare = (text: string): Share | undefined => {
  const body = text
    .slice(PREFIX.length)
    .toUpperCase()
    .replaceAll("0", "O")
    .replaceAll("1", "I")
    .replaceAll("8", "B")
    .replace(/[^A-Z2-7]/g, "");
  const bytes = fromBase32(body);
  if (!bytes.ok || bytes.value.length < 28 || !isIntact(bytes.value))
    return undefined;
  const [a, b, needed, number] = bytes.value;
  return {
    set: `${a}.${b}`,
    needed,
    number,
    data: bytes.value.subarray(4, -4),
  };
};

export type Collected = {
  shares: Share[];
  /** Positions, from 1, of shares that have a typing mistake. */
  damaged: number[];
  needed: number;
  /** Said when the shares don't belong together. */
  problem?: string;
};

/** Reads all shares in a text, in any order and layout. */
export const collectShares = (text: string): Collected => {
  const pieces = text
    .split(/(?=TRS1)/i)
    .filter((piece) => /^TRS1/i.test(piece));
  const read = pieces.map(readShare);
  const shares = new Map<string, Share>();
  for (const share of read)
    if (share) shares.set(`${share.set}/${share.number}`, share);
  const list = [...shares.values()];
  const mixed = list.some(({ set }) => set !== list[0].set);
  return {
    shares: list,
    damaged: read.flatMap((share, index) => (share ? [] : [index + 1])),
    needed: list[0]?.needed ?? 0,
    problem: mixed
      ? "These shares come from different secrets, so they can't be combined. Remove the ones that don't belong."
      : text.trim() && !pieces.length
        ? "No share found. A share starts with TRS1."
        : undefined,
  };
};

/** Brings the secret back from enough shares of one set. */
export const combineShares = ({
  shares,
  needed,
  problem,
}: Collected): Result<string> => {
  if (problem) return failure(problem);
  if (!shares.length || shares.length < needed)
    return failure("There aren't enough shares yet.");
  const used = shares.slice(0, needed);
  if (used.some(({ data }) => data.length !== used[0].data.length))
    return failure("These shares don't fit together.");
  // Lagrange interpolation at 0. In this field, adding and subtracting are both XOR.
  const weights = used.map(({ number }) =>
    used.reduce(
      (weight, other) =>
        other.number === number
          ? weight
          : multiply(weight, divide(other.number, other.number ^ number)),
      1,
    ),
  );
  const data = used[0].data.map((_, position) =>
    used.reduce(
      (sum, share, index) =>
        sum ^ multiply(share.data[position], weights[index]),
      0,
    ),
  );
  const length = new DataView(data.buffer).getUint16(0);
  const secret =
    isIntact(data) && length + 6 <= data.length
      ? utf8Decode(data.subarray(2, 2 + length))
      : null;
  return secret === null
    ? failure("These shares don't fit together. One of them may be altered.")
    : success(secret);
};
