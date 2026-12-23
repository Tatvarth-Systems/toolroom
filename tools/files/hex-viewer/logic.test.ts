import { describe, expect, it } from "vitest";

import { findBytes } from "./find";
import {
  parseHex,
  parsePlace,
  parseRange,
  placeText,
  readValues,
  toNeedles,
  writeBytes,
} from "./logic";

/** Finds a text or bytes and gives the places. */
const find = async (
  data: BlobPart[],
  query: string,
  kind: "text" | "hex" = "text",
  matchCase = false,
) =>
  (
    await findBytes({
      file: new Blob(data),
      needles: toNeedles(query, kind, matchCase),
    })
  ).hits.map(({ at }) => at);

describe("reading what is typed", () => {
  it("knows places in both notations", () => {
    expect(
      ["1200", "0x4B0", "4b0h", " 1,200 ", "4B0", ""].map(parsePlace),
    ).toEqual([1200, 1200, 1200, 1200, undefined, undefined]);
  });

  it("knows stretches and keeps them in the file", () => {
    expect(parseRange("0x10-0x1F", 100)).toEqual({ from: 16, to: 31 });
    expect(parseRange("90 - 500", 100)).toEqual({ from: 90, to: 99 });
    expect(parseRange("7", 100)).toEqual({ from: 7, to: 7 });
    expect(parseRange("100", 100)).toBeUndefined();
    expect(parseRange("1-2-3", 100)).toBeUndefined();
  });

  it("knows bytes in several notations", () => {
    for (const text of [
      "FF D8 00",
      "ffd800",
      "0xFF, 0xD8, 0x00",
      "\\xFF\\xD8\\x00",
    ])
      expect(parseHex(text)).toEqual([255, 216, 0]);
    expect([parseHex("FFD"), parseHex("GG"), parseHex("")]).toEqual([
      undefined,
      undefined,
      undefined,
    ]);
  });
});

describe("findBytes", () => {
  it("finds text in any case and in UTF-16", async () => {
    const wide = new Uint8Array([71, 0, 111, 0, 97, 0]);
    expect(await find(["goa GOA Goa ", wide], "Goa")).toEqual([0, 4, 8, 12]);
    expect(await find(["goa GOA Goa"], "Goa", "text", true)).toEqual([8]);
    expect(await find(["गोवा गोवा"], "गोवा")).toEqual([0, 13]);
    expect(await find(["aaaa"], "aa")).toEqual([0, 1, 2]);
  });

  it("finds bytes at every place around the border of two pieces", async () => {
    for (let shift = -5; shift <= 2; shift += 1) {
      const data = new Uint8Array(8_000_020);
      data.set([1, 2, 3, 4], 8_000_000 + shift);
      expect(await find([data], "01020304", "hex")).toEqual([
        8_000_000 + shift,
      ]);
    }
  });

  it("stops at the limit and copes with nothing", async () => {
    const { hits, more } = await findBytes({
      file: new Blob([new Uint8Array(20_000)]),
      needles: toNeedles("00", "hex", false),
    });
    expect([hits.length, more]).toEqual([10_000, true]);
    expect(await find(["abc"], "")).toEqual([]);
    expect(await find(["ab"], "abc")).toEqual([]);
  });
});

describe("showing bytes", () => {
  it("reads numbers in both orders", () => {
    const bytes = new Uint8Array([0xff, 0xff, 0xff, 0xfe, 0, 0, 0, 0]);
    /** Finds a reading. */
    const value = (little: boolean, label: string) =>
      readValues(bytes, little).find((one) => one.label === label)?.value;
    expect(value(true, "8 bits")).toBe("255 or -1");
    expect(value(false, "32 bits")).toBe("4294967294 or -2");
    expect(value(true, "64 bits")).toBe("4278190079");
    expect(
      readValues(bytes.subarray(0, 1), true).map(({ label }) => label),
    ).toEqual(["8 bits", "Binary"]);
    const date = new Uint8Array(4);
    new DataView(date.buffer).setUint32(0, 1_793_610_900, true);
    expect(readValues(date, true).at(-1)?.value).toBe(
      "2026-11-02 09:15:00 UTC",
    );
  });

  it("writes places and bytes", () => {
    expect(placeText(255, 1000)).toBe("000000FF");
    expect(placeText(255, 2 ** 36)).toBe("00000000FF");
    const bytes = new Uint8Array([72, 105, 0]);
    expect(writeBytes(bytes, "hex")).toBe("48 69 00");
    expect(writeBytes(bytes, "c")).toBe("{ 0x48, 0x69, 0x00 }");
    expect(writeBytes(bytes, "base64")).toBe("SGkA");
  });
});
