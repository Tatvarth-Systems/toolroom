import { describe, expect, it } from "vitest";

import { decodeBytes } from "./decode";

describe("decodeBytes", () => {
  it("reads UTF-8 with and without a BOM", () => {
    const text = "₹ नमस्ते";
    const bytes = new TextEncoder().encode(text);
    expect(decodeBytes(bytes)).toEqual({ text, encoding: "UTF-8", bom: false });
    expect(decodeBytes(new Uint8Array([0xef, 0xbb, 0xbf, ...bytes]))).toEqual({
      text,
      encoding: "UTF-8",
      bom: true,
    });
  });

  it("reads UTF-16 LE from its BOM", () => {
    expect(decodeBytes(new Uint8Array([0xff, 0xfe, 0x41, 0x00])).text).toBe(
      "A",
    );
  });

  it("falls back to Windows-1252 for bytes that aren't UTF-8", () => {
    // "café" saved by an older Windows program: é is the single byte 0xE9.
    const result = decodeBytes(new Uint8Array([0x63, 0x61, 0x66, 0xe9]));
    expect(result.text).toBe("café");
    expect(result.encoding).toBe("Windows-1252");
  });
});
