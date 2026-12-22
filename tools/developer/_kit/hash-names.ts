/** The hashes on offer with their length in bytes; kept apart from the library so pages can list them without loading it. */
export const HASH_SIZES = {
  MD5: 16,
  "SHA-1": 20,
  "SHA-256": 32,
  "SHA-384": 48,
  "SHA-512": 64,
  "SHA3-256": 32,
  "SHA3-384": 48,
  "SHA3-512": 64,
} as const;

export type HashName = keyof typeof HASH_SIZES;

export const HASH_NAMES = Object.keys(HASH_SIZES) as HashName[];

/** Hashes that can be forged on purpose, so they only guard against accidents. */
export const BROKEN_HASHES: ReadonlySet<HashName> = new Set(["MD5", "SHA-1"]);
