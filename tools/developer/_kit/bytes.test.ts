import { describe, expect, it } from "vitest";

import {
  fromBase32,
  fromBase64,
  fromHex,
  toBase32,
  toBase64,
  toHex,
  utf8Decode,
  utf8Encode,
} from "./bytes";

/** Unwraps a result's bytes as text, or returns the error. */
const text = (result: ReturnType<typeof fromBase64>) =>
  result.ok ? utf8Decode(result.value) : result.error;

describe("RFC 4648 test vectors", () => {
  const vectors = [
    ["", "", ""],
    ["f", "Zg==", "MY======"],
    ["fo", "Zm8=", "MZXQ===="],
    ["foo", "Zm9v", "MZXW6==="],
    ["foob", "Zm9vYg==", "MZXW6YQ="],
    ["fooba", "Zm9vYmE=", "MZXW6YTB"],
    ["foobar", "Zm9vYmFy", "MZXW6YTBOI======"],
  ];
  it.each(vectors)("round-trips %j", (plain, base64, base32) => {
    expect(toBase64(utf8Encode(plain))).toBe(base64);
    expect(toBase32(utf8Encode(plain))).toBe(base32);
    expect(text(fromBase64(base64))).toBe(plain);
    expect(text(fromBase32(base32))).toBe(plain);
  });
});

describe("base64", () => {
  it("supports the URL-safe alphabet and missing padding", () => {
    const bytes = new Uint8Array([251, 255, 254, 255]);
    expect(toBase64(bytes)).toBe("+//+/w==");
    const safe = toBase64(bytes, { urlSafe: true, padding: false });
    expect(safe).toBe("-__-_w");
    expect(fromBase64(safe)).toEqual({ ok: true, value: bytes });
  });

  it("joins large input without stray padding", () => {
    const bytes = new Uint8Array(200_001).map((_, i) => i % 256);
    const encoded = toBase64(bytes);
    expect(encoded).toBe(Buffer.from(bytes).toString("base64"));
    expect(fromBase64(encoded)).toEqual({ ok: true, value: bytes });
  });

  it("explains bad characters, inner padding and impossible lengths", () => {
    expect(text(fromBase64("Zm9*"))).toContain('"*"');
    expect(text(fromBase64("Zg==Zg=="))).toContain("joined together");
    expect(text(fromBase64("Zm9vY"))).toContain("length");
  });
});

describe("hex", () => {
  it("reads common notations", () => {
    for (const input of ["48 69", "0x48,0x69", "\\x48\\x69", "48:69", "4869"])
      expect(text(fromHex(input))).toBe("Hi");
    expect(fromHex("0x9 0xA")).toMatchObject({
      value: new Uint8Array([9, 10]),
    });
    expect(toHex(utf8Encode("₹"), " ")).toBe("e2 82 b9");
  });

  it("rejects odd lengths and other letters", () => {
    expect(fromHex("486").ok).toBe(false);
    expect(fromHex("4g").ok).toBe(false);
  });
});

it("reports invalid UTF-8 as null", () => {
  expect(utf8Decode(new Uint8Array([0xff, 0xfe, 0x00]))).toBeNull();
});
