import {
  fromBase64,
  fromHex,
  toBase64,
  toHex,
  utf8Encode,
  type Bytes,
} from "@/tools/developer/_kit/bytes";
import { HASH_SIZES, type HashName } from "@/tools/developer/_kit/hash-names";
import { success, type Result } from "@/tools/developer/_kit/result";

export type TextEncoding = "text" | "hex" | "base64";
export type DigestFormat = "hex" | "upper" | "base64";

/** Reads the input or key box as bytes. */
export const readInput = (
  text: string,
  encoding: TextEncoding,
): Result<Bytes> => {
  if (encoding === "hex") return fromHex(text);
  return encoding === "base64" ? fromBase64(text) : success(utf8Encode(text));
};

/** Writes a hash as hex or Base64. */
export const formatDigest = (
  digest: Uint8Array,
  format: DigestFormat,
): string => {
  if (format === "base64") return toBase64(digest);
  const hex = toHex(digest);
  return format === "upper" ? hex.toUpperCase() : hex;
};

/** Reads a hash someone gave you, in hex or Base64, whatever its case or a "sha256:" style prefix. */
export const parseExpected = (text: string): Bytes | undefined => {
  const clean = text
    .trim()
    .replace(/^(?:md5|sha-?\d+(?:-\d+)?)[:=-]\s*/i, "")
    .replace(/\s+/g, "");
  const sizes = new Set<number>(Object.values(HASH_SIZES));
  for (const read of [fromHex, fromBase64]) {
    const bytes = read(clean);
    if (bytes.ok && sizes.has(bytes.value.length)) return bytes.value;
  }
  return undefined;
};

/** Finds which of the computed hashes equals the expected one. */
export const findMatch = (
  digests: readonly { name: HashName; digest: Uint8Array }[],
  expected: Uint8Array,
): HashName | undefined => {
  const wanted = toHex(expected);
  return digests.find(({ digest }) => toHex(digest) === wanted)?.name;
};
