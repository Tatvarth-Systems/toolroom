import { hmac } from "@noble/hashes/hmac.js";
import { md5, sha1 } from "@noble/hashes/legacy.js";
import { sha256, sha384, sha512 } from "@noble/hashes/sha2.js";
import { sha3_256, sha3_384, sha3_512 } from "@noble/hashes/sha3.js";

import type { HashName } from "./hash-names";

const HASHES = {
  MD5: md5,
  "SHA-1": sha1,
  "SHA-256": sha256,
  "SHA-384": sha384,
  "SHA-512": sha512,
  "SHA3-256": sha3_256,
  "SHA3-384": sha3_384,
  "SHA3-512": sha3_512,
} as const satisfies Record<HashName, unknown>;

export type Hasher = {
  update: (bytes: Uint8Array) => unknown;
  digest: () => Uint8Array;
};

/** Starts a hash that takes its data in pieces. */
export const createHasher = (name: HashName): Hasher => HASHES[name].create();

/** Hashes bytes in one go. */
export const hashBytes = (name: HashName, bytes: Uint8Array): Uint8Array =>
  HASHES[name](bytes);

/** Computes an HMAC, a hash that also depends on a secret key. */
export const hmacBytes = (
  name: HashName,
  key: Uint8Array,
  bytes: Uint8Array,
): Uint8Array => hmac(HASHES[name], key, bytes);
