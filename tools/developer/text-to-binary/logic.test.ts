import { describe, expect, it } from "vitest";

import { utf8Encode } from "../_kit/bytes";
import {
  bytesToText,
  describeCharacters,
  readBytes,
  writeBytes,
  type ByteFormat,
} from "./logic";

/** Reads bytes and returns the text, or the error. */
const read = (text: string, format: ByteFormat) => {
  const result = readBytes(text, format);
  return result.ok ? bytesToText(result.value).text : result.error;
};

describe("writeBytes", () => {
  it("matches the table on the page", () => {
    /** Writes text in one format with spaces. */
    const show = (text: string, format: ByteFormat) =>
      writeBytes(utf8Encode(text), format, " ");
    expect(show("A", "binary")).toBe("01000001");
    expect(show("A", "octal")).toBe("101");
    expect(show("Hi", "binary")).toBe("01001000 01101001");
    expect(show("Hi", "decimal")).toBe("72 105");
    expect(show("Hi", "base32")).toBe("JBUQ====");
    expect(show("é", "hex")).toBe("c3 a9");
    expect(show("₹", "hex")).toBe("e2 82 b9");
    expect(show("₹", "decimal")).toBe("226 130 185");
    expect(show("👋", "hex")).toBe("f0 9f 91 8b");
  });

  it("keeps decimal readable without a separator", () => {
    expect(writeBytes(utf8Encode("Hi"), "decimal", "")).toBe("72 105");
  });
});

describe("readBytes", () => {
  it.each(["binary", "hex", "decimal", "octal", "base32"] as const)(
    "round-trips %s with and without spaces",
    (format) => {
      const text = "Hi ₹ नमस्ते 👋";
      for (const separator of [" ", ", ", ""])
        expect(
          read(writeBytes(utf8Encode(text), format, separator), format),
        ).toBe(text);
    },
  );

  it("reads short groups and 0b prefixes", () => {
    expect(read("1001000 1101001", "binary")).toBe("Hi");
    expect(read("0b01001000,0b01101001", "binary")).toBe("Hi");
  });

  it("explains wrong digits, odd lengths and large values", () => {
    expect(read("01002", "binary")).toContain('"2"');
    expect(read("010010000", "binary")).toContain("9 digits");
    expect(read("01001000 1101001", "binary")).toContain("7 digits");
    expect(read("300", "decimal")).toContain("more than 255");
    expect(read("777", "octal")).toContain("more than 255");
  });
});

it("falls back to single bytes when the data isn't UTF-8", () => {
  expect(bytesToText(new Uint8Array([0xe9]))).toEqual({
    text: "é",
    utf8: false,
  });
});

it("describes whole characters, not halves of emoji", () => {
  expect(describeCharacters("A👋B", "hex", 2)).toEqual([
    { char: "A", codePoint: "U+0041", bytes: "41" },
    { char: "👋", codePoint: "U+1F44B", bytes: "f0 9f 91 8b" },
  ]);
});
