import { argon2d, argon2i, argon2id } from "@noble/hashes/argon2.js";
import { sha1 } from "@noble/hashes/legacy.js";
import { scrypt } from "@noble/hashes/scrypt.js";
import bcrypt from "bcryptjs";

import {
  concatBytes,
  fromBase64,
  toBase64,
  utf8Encode,
} from "@/tools/developer/_kit/bytes";
import { randomBytes, randomString } from "@/tools/developer/_kit/random";

import type { HashJob, HashReport, HashSettings } from "./password-hash-types";
import { CRYPT_ALPHABET, md5Crypt, shaCrypt } from "./unix-crypt";

/** Limits for checking a pasted hash, so that a made-up one can't use up the device. */
const MOST_MEMORY = 512 * 1024 * 1024;
const MOST_BCRYPT_COST = 16;
const MOST_ROUNDS = 1_000_000;

/** Encodes bytes as Base64 without padding, as hash strings use it. */
const plain64 = (bytes: Uint8Array): string =>
  toBase64(bytes, { padding: false });

/** Makes a random salt from the characters crypt() allows. */
const cryptSalt = (length: number): string =>
  randomString([...CRYPT_ALPHABET], length);

/** Hashes one password with fresh random salt. */
export const createHash = (
  password: string,
  settings: HashSettings,
): string => {
  switch (settings.method) {
    case "bcrypt": {
      const cost = String(settings.cost).padStart(2, "0");
      const salt = `$2b$${cost}$${bcrypt.encodeBase64(randomBytes(16), 16)}`;
      // $2y$ and $2b$ are the same calculation; Apache and PHP write the first.
      return bcrypt
        .hashSync(password, salt)
        .replace(/^\$2b/, `$${settings.version ?? "2b"}`);
    }
    case "argon2id": {
      const { memory, passes, lanes } = settings;
      const salt = randomBytes(16);
      const hash = argon2id(utf8Encode(password), salt, {
        m: memory,
        t: passes,
        p: lanes,
        dkLen: 32,
      });
      return `$argon2id$v=19$m=${memory},t=${passes},p=${lanes}$${plain64(salt)}$${plain64(hash)}`;
    }
    case "scrypt": {
      const { power, lanes } = settings;
      const salt = randomBytes(16);
      const hash = scrypt(utf8Encode(password), salt, {
        N: 2 ** power,
        r: 8,
        p: lanes,
        dkLen: 32,
      });
      return `$scrypt$ln=${power},r=8,p=${lanes}$${plain64(salt)}$${plain64(hash)}`;
    }
    case "sha512crypt":
      return shaCrypt(password, cryptSalt(16), "$6$");
    case "apr1":
      return md5Crypt(password, cryptSalt(8), "$apr1$");
  }
};

/** Compares bytes without stopping at the first difference. */
const sameBytes = (a: Uint8Array, b: Uint8Array): boolean =>
  a.length === b.length &&
  a.reduce((difference, byte, index) => difference | (byte ^ b[index]), 0) ===
    0;

/** Decodes Base64, or gives nothing when it is damaged. */
const read64 = (text: string): Uint8Array | undefined => {
  const result = fromBase64(text);
  return result.ok ? result.value : undefined;
};

type Verdict = Extract<HashReport, { kind: "checked" }>;

/** Says that a hash can't be checked, and why. */
const refuse = (error: string): Verdict => ({ kind: "checked", error });

/** Compares a password with an Argon2 hash. */
const checkArgon2 = (password: string, hash: string): Verdict => {
  const parts =
    /^\$argon2(id|i|d)\$(?:v=(\d+)\$)?m=(\d+),t=(\d+),p=(\d+)\$([\w+/]+)\$([\w+/]+)$/.exec(
      hash,
    );
  const salt = parts && read64(parts[6]);
  const expected = parts && read64(parts[7]);
  if (!salt || !expected || salt.length < 8 || expected.length < 4)
    return refuse("This Argon2 hash is incomplete. Copy the whole line.");
  const [m, t, p] = [parts[3], parts[4], parts[5]].map(Number);
  if (m * 1024 > MOST_MEMORY || t > 50 || p > 255)
    return refuse(
      `This hash asks for more work than a web page should do (m=${m}, t=${t}, p=${p}).`,
    );
  const run = { id: argon2id, i: argon2i, d: argon2d }[
    parts[1] as "id" | "i" | "d"
  ];
  const actual = run(utf8Encode(password), salt, {
    m,
    t,
    p,
    dkLen: expected.length,
    version: Number(parts[2] ?? 16),
  });
  return {
    kind: "checked",
    match: sameBytes(actual, expected),
    method: `Argon2${parts[1]}`,
    details: `${Math.round(m / 1024)} MiB of memory, ${t} passes, ${p} lanes`,
  };
};

/** Compares a password with an scrypt hash. */
const checkScrypt = (password: string, hash: string): Verdict => {
  const parts =
    /^\$scrypt\$ln=(\d+),r=(\d+),p=(\d+)\$([\w+/]+)\$([\w+/]+)$/.exec(hash);
  const salt = parts && read64(parts[4]);
  const expected = parts && read64(parts[5]);
  if (!salt || !expected || expected.length < 4)
    return refuse(
      "This scrypt hash isn't in the $scrypt$ln=…,r=…,p=… form, or part of it is missing.",
    );
  const [power, r, p] = [parts[1], parts[2], parts[3]].map(Number);
  if (power < 1 || !r || !p || 128 * r * 2 ** power > MOST_MEMORY || p > 32)
    return refuse(
      `This hash asks for more work than a web page should do (ln=${power}, r=${r}, p=${p}).`,
    );
  const actual = scrypt(utf8Encode(password), salt, {
    N: 2 ** power,
    r,
    p,
    dkLen: expected.length,
    maxmem: MOST_MEMORY * 2,
  });
  return {
    kind: "checked",
    match: sameBytes(actual, expected),
    method: "scrypt",
    details: `N=2^${power}, r=${r}, p=${p}`,
  };
};

/** Compares a password with a salted or plain SHA-1 entry, as in LDAP and old htpasswd files. */
const checkSha1 = (password: string, hash: string): Verdict => {
  const salted = hash.startsWith("{SSHA}");
  const data = read64(hash.slice(hash.indexOf("}") + 1));
  if (!data || (salted ? data.length <= 20 : data.length !== 20))
    return refuse("The part after the brackets is damaged.");
  const actual = sha1(concatBytes(utf8Encode(password), data.subarray(20)));
  return {
    kind: "checked",
    match: sameBytes(actual, data.subarray(0, 20)),
    method: salted ? "Salted SHA-1" : "SHA-1 without salt",
    details: "Far too fast for passwords. Replace it when you can.",
  };
};

/** Works out how a hash was made and compares a password with it. */
export const checkHash = (password: string, text: string): Verdict => {
  // Lines from an htpasswd file start with "user:".
  const hash = text.trim().replace(/^[^:$\s{]+:(?=[${])/, "");
  if (hash.startsWith("$2x$"))
    return refuse(
      "This is an old, faulty kind of bcrypt, which this page can't check. Set a new password to replace it.",
    );
  if (/^\$2[aby]?\$/.test(hash)) {
    const parts = /^\$2[aby]\$(\d\d)\$[./A-Za-z\d]{53}$/.exec(hash);
    if (!parts)
      return refuse(
        "This bcrypt hash isn't complete. It should be 60 characters long.",
      );
    const cost = Number(parts[1]);
    if (cost < 4 || cost > MOST_BCRYPT_COST)
      return refuse(
        `The cost of ${cost} is outside the range this page can check (4 to ${MOST_BCRYPT_COST}).`,
      );
    return {
      kind: "checked",
      match: bcrypt.compareSync(password, hash),
      method: "bcrypt",
      details: `Cost ${cost}, which is ${2 ** cost} rounds`,
    };
  }
  if (hash.startsWith("$argon2")) return checkArgon2(password, hash);
  if (hash.startsWith("$scrypt$")) return checkScrypt(password, hash);
  if (/^\{S?SHA\}/.test(hash)) return checkSha1(password, hash);
  const md = /^(\$1\$|\$apr1\$)([^$]{0,8})\$[./A-Za-z\d]{22}$/.exec(hash);
  if (md)
    return {
      kind: "checked",
      match: md5Crypt(password, md[2], md[1] as "$1$" | "$apr1$") === hash,
      method: md[1] === "$1$" ? "MD5 crypt" : "Apache MD5 (apr1)",
      details: "1,000 rounds, too few today. Replace it when you can.",
    };
  const sha =
    /^(\$[56]\$)(?:rounds=(\d+)\$)?([^$]{0,16})\$[./A-Za-z\d]{43,86}$/.exec(
      hash,
    );
  if (sha) {
    const rounds = sha[2] === undefined ? undefined : Number(sha[2]);
    if ((rounds ?? 0) > MOST_ROUNDS)
      return refuse(
        `This hash asks for ${rounds} rounds, more than a web page should do.`,
      );
    return {
      kind: "checked",
      match:
        shaCrypt(password, sha[3], sha[1] as "$5$" | "$6$", rounds) === hash,
      method: sha[1] === "$5$" ? "SHA-256 crypt" : "SHA-512 crypt",
      details: `${rounds ?? 5000} rounds`,
    };
  }
  return refuse(
    "This isn't a password hash this page can check. It reads bcrypt, Argon2, scrypt, SHA-crypt, Apache MD5 and {SHA} or {SSHA} entries.",
  );
};

/** Does one job for the page; runs in a worker because hashing is slow on purpose. */
export const runHashJob = (job: HashJob): HashReport => {
  if (job.kind === "check") return checkHash(job.password, job.hash);
  const started = performance.now();
  const hashes = job.passwords.map((password) =>
    createHash(password, job.settings),
  );
  return {
    kind: "created",
    hashes,
    milliseconds: performance.now() - started,
  };
};
