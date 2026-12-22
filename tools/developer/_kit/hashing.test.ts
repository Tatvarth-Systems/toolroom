import { createHash, createHmac } from "node:crypto";
import { expect, it } from "vitest";

import { toHex, utf8Encode } from "./bytes";
import { HASH_NAMES, HASH_SIZES } from "./hash-names";
import { createHasher, hashBytes, hmacBytes } from "./hashing";

/** Node's name for a hash, e.g. "SHA3-256" → "sha3-256" and "SHA-256" → "sha256". */
const nodeName = (name: string) => name.toLowerCase().replace("sha-", "sha");

it.each(HASH_NAMES)("%s agrees with Node, whole and in pieces", (name) => {
  for (const text of ["", "hello", "₹500 नमस्ते ".repeat(500)]) {
    const bytes = utf8Encode(text);
    const expected = createHash(nodeName(name)).update(bytes).digest("hex");
    expect(toHex(hashBytes(name, bytes))).toBe(expected);
    const hasher = createHasher(name);
    for (let i = 0; i < bytes.length; i += 777)
      hasher.update(bytes.subarray(i, i + 777));
    expect(toHex(hasher.digest())).toBe(expected);
    const key = utf8Encode("a secret that is longer than one block ".repeat(6));
    expect(toHex(hmacBytes(name, key, bytes))).toBe(
      createHmac(nodeName(name), key).update(bytes).digest("hex"),
    );
  }
  expect(hashBytes(name, utf8Encode("x")).length).toBe(HASH_SIZES[name]);
});

it("matches RFC 4231 test case 2 for HMAC-SHA-256", () => {
  expect(
    toHex(
      hmacBytes(
        "SHA-256",
        utf8Encode("Jefe"),
        utf8Encode("what do ya want for nothing?"),
      ),
    ),
  ).toBe("5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843");
});
