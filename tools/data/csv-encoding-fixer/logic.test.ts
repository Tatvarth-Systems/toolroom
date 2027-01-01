import { describe, expect, it } from "vitest";

import {
  countReplacement,
  decodeAs,
  detectEncoding,
  repairMojibake,
} from "./logic";

const encode = (text: string) => new TextEncoder().encode(text);

/** Encodes text as Windows-1252 bytes (only characters that encoding has). */
const cp1252 = (text: string) => {
  const decoder = new TextDecoder("windows-1252");
  const lookup = new Map<string, number>();
  for (let byte = 0; byte < 256; byte += 1)
    lookup.set(decoder.decode(new Uint8Array([byte])), byte);
  return new Uint8Array([...text].map((char) => lookup.get(char) ?? 63));
};

describe("detectEncoding", () => {
  it("trusts a byte order mark", () => {
    expect(
      detectEncoding(new Uint8Array([0xef, 0xbb, 0xbf, 0x61])),
    ).toMatchObject({ encoding: "utf-8", confidence: "certain", bom: true });
    expect(detectEncoding(new Uint8Array([0xff, 0xfe, 0x61, 0]))).toMatchObject(
      { encoding: "utf-16le", bom: true },
    );
  });

  it("recognises UTF-8, plain ASCII and UTF-16 without a mark", () => {
    expect(detectEncoding(encode("naïve,₹"))).toMatchObject({
      encoding: "utf-8",
      confidence: "likely",
    });
    expect(detectEncoding(encode("plain"))).toMatchObject({
      encoding: "utf-8",
      ascii: true,
    });
    const utf16 = new Uint8Array(
      [...encode("name,city\n")].flatMap((byte) => [byte, 0]),
    );
    expect(detectEncoding(utf16)).toMatchObject({
      encoding: "utf-16le",
      confidence: "likely",
    });
  });

  it("falls back to Windows-1252 for bytes that aren't UTF-8", () => {
    const bytes = cp1252("Café, Zoë");
    expect(detectEncoding(bytes)).toMatchObject({
      encoding: "windows-1252",
      confidence: "guess",
    });
    expect(decodeAs(bytes, "windows-1252")).toBe("Café, Zoë");
  });
});

describe("decodeAs", () => {
  it("reads other encodings and drops the byte order mark", () => {
    expect(decodeAs(new Uint8Array([0xef, 0xbb, 0xbf, 0x61]), "utf-8")).toBe(
      "a",
    );
    expect(
      decodeAs(
        new Uint8Array([0xcf, 0xf0, 0xe8, 0xe2, 0xe5, 0xf2]),
        "windows-1251",
      ),
    ).toBe("Привет");
  });
});

describe("repairMojibake", () => {
  it("leaves quoted words in capitals alone", () => {
    for (const text of [
      "“CAFÉ”",
      "„MENÜ“",
      "‘JOSÉ’",
      "CAFÉ…",
      "PROTÉGÉ™",
      "“PERÚ”",
      "“MAMÃ”",
      "“café”…",
      "VOILÀ – “Ä”",
    ])
      expect(repairMojibake(text)).toEqual({ text, fixed: 0 });
  });

  it("repairs capitals and single words", () => {
    expect(repairMojibake("Ã–sterreich").text).toBe("Österreich");
    expect(repairMojibake("JOSÃ‰").text).toBe("JOSÉ");
    expect(repairMojibake("à¤¨à¤¾à¤®").text).toBe("नाम");
    expect(repairMojibake("Itâ€™s").text).toBe("It’s");
  });

  it("restores UTF-8 text that was read as Windows-1252", () => {
    const garbled = decodeAs(
      encode("Café ₹500 – “Asha’s” नमस्ते 👍"),
      "windows-1252",
    );
    expect(garbled).toContain("Ã©");
    expect(repairMojibake(garbled)).toEqual({
      text: "Café ₹500 – “Asha’s” नमस्ते 👍",
      fixed: 13,
    });
  });

  it("repairs text exactly as Excel shows it", () => {
    expect(
      repairMojibake("â‚¹500, Josâ€™s cafÃ©, à¤¨à¤®à¤¸à¥\u008Dà¤¤à¥‡").text,
    ).toBe("₹500, Jos’s café, नमस्ते");
  });

  it("repairs text garbled twice", () => {
    const once = decodeAs(encode("₹"), "windows-1252");
    const twice = decodeAs(encode(once), "windows-1252");
    expect(repairMojibake(twice).text).toBe("₹");
  });

  it("leaves correct accented text alone", () => {
    expect(repairMojibake("Café, Zoë, Ærø, ©2026, Straße, ÀÉ")).toEqual({
      text: "Café, Zoë, Ærø, ©2026, Straße, ÀÉ",
      fixed: 0,
    });
  });
});

describe("countReplacement", () => {
  it("counts unreadable characters", () => {
    expect(countReplacement("a\uFFFDb\uFFFD")).toBe(2);
  });
});
