import { describe, expect, it } from "vitest";

import {
  decodeBase64,
  encodeText,
  toDataUri,
  type EncodeOptions,
} from "./logic";

const PLAIN: EncodeOptions = { urlSafe: false, padding: true, wrap: false };

/** Decodes and returns the text, or the error. */
const decodeText = (input: string) => {
  const result = decodeBase64(input);
  return result.ok ? result.value.text : result.error;
};

describe("encodeText", () => {
  it("matches the examples on the page", () => {
    expect(encodeText("Hello", PLAIN)).toBe("SGVsbG8=");
    expect(encodeText("₹500", PLAIN)).toBe("4oK5NTAw");
    expect(encodeText("a?>", PLAIN)).toBe("YT8+");
    expect(encodeText("a?>", { ...PLAIN, urlSafe: true })).toBe("YT8-");
  });

  it("wraps at 76 characters and still decodes", () => {
    const text = "नमस्ते ToolRoom ".repeat(20);
    const encoded = encodeText(text, { ...PLAIN, wrap: true });
    expect(Math.max(...encoded.split("\n").map((l) => l.length))).toBe(76);
    expect(decodeText(encoded)).toBe(text);
  });
});

describe("decodeBase64", () => {
  it("handles empty, URL-safe and unpadded input", () => {
    expect(decodeText("")).toBe("");
    expect(decodeText("YT8-")).toBe("a?>");
    expect(decodeText("SGVsbG8")).toBe("Hello");
  });

  it("reads data URIs and recognises files", () => {
    const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0]);
    const result = decodeBase64(toDataUri(png, "image/png"));
    expect(result).toMatchObject({
      ok: true,
      value: { text: null, type: { extension: "png" } },
    });
    expect(
      decodeBase64("data:image/svg+xml;charset=utf-8;base64,PHN2Zy8+"),
    ).toMatchObject({
      value: { text: "<svg/>", type: { mime: "image/svg+xml" } },
    });
  });

  it("does not show binary data as text", () => {
    expect(decodeText("AAECAw==")).toBeNull();
    expect(decodeText("/w==")).toBeNull();
  });
});
