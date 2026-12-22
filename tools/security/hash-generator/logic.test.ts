import { describe, expect, it } from "vitest";

import { toHex, utf8Encode } from "@/tools/developer/_kit/bytes";
import { HASH_NAMES } from "@/tools/developer/_kit/hash-names";
import { hashBytes } from "@/tools/developer/_kit/hashing";

import { findMatch, formatDigest, parseExpected, readInput } from "./logic";

const HELLO =
  "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824";

it("matches the examples on the page", () => {
  /** Hashes text as lowercase hex. */
  const sha256 = (text: string) =>
    toHex(hashBytes("SHA-256", utf8Encode(text)));
  expect(sha256("hello")).toBe(HELLO);
  expect(sha256("hello\n")).toBe(
    "5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03",
  );
  expect(sha256("Hello")).toBe(
    "185f8db32271fe25f561a6fc938b2e264306ec304eda518007d1764826381969",
  );
});

describe("parseExpected", () => {
  it("accepts hex, Base64, capitals, spaces and prefixes", () => {
    const base64 = Buffer.from(HELLO, "hex").toString("base64");
    for (const text of [
      HELLO,
      HELLO.toUpperCase(),
      ` sha256:${HELLO}\n`,
      `sha256-${base64}`,
      base64,
      HELLO.replace(/(.{8})/g, "$1 "),
    ])
      expect(toHex(parseExpected(text) ?? new Uint8Array())).toBe(HELLO);
  });

  it("rejects text that can't be one of these hashes", () => {
    expect(parseExpected("")).toBeUndefined();
    expect(parseExpected(HELLO.slice(2))).toBeUndefined();
    expect(parseExpected("not a hash!")).toBeUndefined();
  });
});

it("finds the algorithm that made a hash", () => {
  const digests = HASH_NAMES.map((name) => ({
    name,
    digest: hashBytes(name, utf8Encode("hello")),
  }));
  for (const { name, digest } of digests)
    expect(findMatch(digests, digest)).toBe(name);
  expect(findMatch(digests, new Uint8Array(32))).toBeUndefined();
});

it("reads input and writes digests in each format", () => {
  expect(readInput("4869", "hex")).toEqual(readInput("Hi", "text"));
  expect(readInput("SGk=", "base64")).toEqual(readInput("Hi", "text"));
  expect(readInput("zz", "hex").ok).toBe(false);
  const bytes = new Uint8Array([171, 205]);
  expect(formatDigest(bytes, "hex")).toBe("abcd");
  expect(formatDigest(bytes, "upper")).toBe("ABCD");
  expect(formatDigest(bytes, "base64")).toBe("q80=");
});
