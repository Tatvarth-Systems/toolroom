/** What the pages and the hashing worker tell each other; free of libraries so pages stay light. */

export type HashSettings =
  | {
      method: "bcrypt";
      cost: number;
      /** How the hash starts: "2y" for Apache and PHP, "2b" elsewhere. */
      version?: "2b" | "2y";
    }
  | {
      method: "argon2id";
      /** Memory in KiB. */
      memory: number;
      passes: number;
      lanes: number;
    }
  | {
      method: "scrypt";
      /** The memory and time setting N, as a power of two. */
      power: number;
      lanes: number;
    }
  | { method: "sha512crypt" }
  | { method: "apr1" };

export type HashJob =
  | { kind: "create"; passwords: readonly string[]; settings: HashSettings }
  | { kind: "check"; password: string; hash: string };

export type HashReport =
  | { kind: "created"; hashes: string[]; milliseconds: number }
  | {
      kind: "checked";
      /** Missing when the hash couldn't be checked. */
      match?: boolean;
      method?: string;
      details?: string;
      error?: string;
    };

/** Bytes of a password that bcrypt reads; the rest is ignored. */
export const BCRYPT_BYTES = 72;

/** Returns whether bcrypt would ignore the end of a password. */
export const isCutByBcrypt = (password: string): boolean =>
  new TextEncoder().encode(password).length > BCRYPT_BYTES;
