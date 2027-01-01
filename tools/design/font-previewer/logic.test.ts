import { deflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";

import {
  familyList,
  fontFace,
  isCollection,
  missingIn,
  nameFromFile,
  readFont,
  textRule,
} from "./logic";

/** Joins 16-bit numbers into bytes. */
const words = (...values: number[]): number[] =>
  values.flatMap((value) => [(value >> 8) & 255, value & 255]);
/** Writes 32-bit numbers as bytes. */
const longs = (...values: number[]): number[] =>
  values.flatMap((value) => words(value >>> 16, value & 0xffff));
/** Turns letters into bytes. */
const letters = (text: string): number[] =>
  [...text].map((letter) => letter.charCodeAt(0));

const family = words(...letters("Test Sans"));
const TABLES: Record<string, number[]> = {
  // A to C through a range with its own list, where B has no shape, and ₹ through a shift.
  cmap: [
    ...words(0, 1, 3, 1),
    ...longs(12),
    ...words(4, 46, 0, 6, 0, 0, 0),
    ...words(67, 0x20b9, 0xffff, 0),
    ...words(65, 0x20b9, 0xffff),
    ...words(0, 0x10000 - 0x20b9 + 3, 1),
    ...words(6, 0, 0),
    ...words(1, 0, 2),
  ],
  fvar: [
    ...words(1, 0, 16, 2, 1, 20, 0, 0),
    ...letters("wght"),
    ...longs(100 * 65_536, 400 * 65_536, 900 * 65_536),
    ...words(0, 256),
  ],
  maxp: [...longs(0x10000), ...words(4)],
  name: [
    ...words(0, 1, 18),
    ...words(3, 1, 0x409, 1, family.length, 0),
    ...family,
  ],
};

/** Builds a small TTF file from the tables above. */
const buildTtf = (): ArrayBuffer => {
  const entries = Object.entries(TABLES);
  let offset = 12 + entries.length * 16;
  const head = [...longs(0x10000), ...words(entries.length, 0, 0, 0)];
  const body: number[] = [];
  for (const [tag, bytes] of entries) {
    head.push(...letters(tag), ...longs(0, offset, bytes.length));
    body.push(...bytes);
    offset += bytes.length;
  }
  return new Uint8Array([...head, ...body]).buffer;
};

/** Builds the same font as a compressed WOFF file. */
const buildWoff = (): ArrayBuffer => {
  const entries = Object.entries(TABLES);
  let offset = 44 + entries.length * 20;
  const head = [
    ...letters("wOFF"),
    ...longs(0x10000, 0),
    ...words(entries.length, 0),
    ...Array<number>(28).fill(0),
  ];
  const body: number[] = [];
  for (const [tag, bytes] of entries) {
    const small = [...deflateSync(new Uint8Array(bytes))];
    const packed = small.length < bytes.length ? small : bytes;
    head.push(
      ...letters(tag),
      ...longs(offset, packed.length, bytes.length, 0),
    );
    body.push(...packed);
    offset += packed.length;
  }
  return new Uint8Array([...head, ...body]).buffer;
};

describe("readFont", () => {
  it.each([
    ["TTF", buildTtf],
    ["WOFF", buildWoff],
  ])("reads names, axes and characters of a %s file", async (_, build) => {
    const font = (await readFont(build()))!;
    expect(font).toMatchObject({
      family: "Test Sans",
      glyphs: 4,
      axes: [{ tag: "wght", name: "Weight", min: 100, start: 400, max: 900 }],
    });
    expect(missingIn("AB C₹ BZ😀", font.has)).toEqual(["B", "Z", "😀"]);
  });

  it("stays quiet about files it can't read", async () => {
    for (const text of ["wOF2 and more", "no font at all", ""])
      expect(
        (await readFont(new Uint8Array(letters(text)).buffer))?.family ?? "",
      ).toBe("");
  });
});

describe("isCollection", () => {
  it("recognises files with several fonts", () => {
    expect(isCollection(new Uint8Array(letters("ttcf....")).buffer)).toBe(true);
    expect(isCollection(new Uint8Array(letters("OTTO")).buffer)).toBe(false);
    expect(isCollection(new ArrayBuffer(0))).toBe(false);
  });
});

describe("CSS", () => {
  const weight = {
    tag: "wght",
    name: "Weight",
    min: 100,
    start: 400,
    max: 900,
  };

  it("loads the file and names a range of weights", () => {
    expect(
      fontFace({ family: 'My "Sans"', file: "My Sans.ttf", axes: [weight] }),
    ).toBe(
      '@font-face {\n  font-family: "My \\"Sans\\"";\n  src: url("/fonts/My%20Sans.ttf") format("truetype");\n  font-weight: 100 900;\n  font-display: swap;\n}',
    );
  });

  it("writes only what differs from the default", () => {
    const style = {
      font: familyList("Inter"),
      size: 18,
      lineHeight: 1.6,
      spacing: 0,
      axes: {},
    };
    expect(textRule("body", style)).toBe(
      'body {\n  font-family: "Inter", sans-serif;\n  font-size: 1.125rem;\n  line-height: 1.6;\n}',
    );
    expect(
      textRule("h1", {
        ...style,
        spacing: -0.02,
        axes: { wght: 650, opsz: 32 },
      }),
    ).toContain(
      '  font-weight: 650;\n  line-height: 1.6;\n  letter-spacing: -0.02em;\n  font-variation-settings: "opsz" 32;',
    );
  });
});

describe("nameFromFile", () => {
  it("makes file names readable", () => {
    expect(nameFromFile("Inter-SemiBold.woff2")).toBe("Inter SemiBold");
    expect(nameFromFile(".ttf")).toBe("Font");
  });
});
