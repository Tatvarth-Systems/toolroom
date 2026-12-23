import { describe, expect, it } from "vitest";

import { pngChunk } from "@/tools/security/_kit/image-parts";

import { isSupported, printSize, readDpi, writeDpi } from "./logic";

/** Writes text as numbers. */
const codes = (text: string) => [...text].map((c) => c.charCodeAt(0));
/** Wraps bytes as a part of a JPG. */
const segment = (marker: number, body: number[]) => [
  0xff,
  marker,
  (body.length + 2) >> 8,
  (body.length + 2) & 255,
  ...body,
];
const SCAN = [0xff, 0xda, 0, 2, 1, 2, 3, 4, 0xff, 0xd9];
const JFIF = segment(0xe0, [...codes("JFIF\0"), 1, 1, 1, 0, 72, 0, 72, 0, 0]);
/** Camera notes in big-endian order with 72 dots per inch at offset 50. */
const EXIF = segment(0xe1, [
  ...codes("Exif\0\0MM\0*"),
  ...[0, 0, 0, 8, 0, 3],
  ...[1, 0x1a, 0, 5, 0, 0, 0, 1, 0, 0, 0, 50],
  ...[1, 0x1b, 0, 5, 0, 0, 0, 1, 0, 0, 0, 50],
  ...[1, 0x28, 0, 3, 0, 0, 0, 1, 0, 2, 0, 0],
  ...[0, 0, 0, 0],
  ...[0, 0, 0, 72, 0, 0, 0, 1],
]);
const PHOTOSHOP = segment(0xed, [
  ...codes("Photoshop 3.0\x008BIM\x03\xed\0\0\0\0\0\x10"),
  ...[0, 72, 0, 0, 0, 1, 0, 1, 0, 72, 0, 0, 0, 1, 0, 1],
]);
/** Joins parts to a JPG. */
const jpeg = (...parts: number[][]) =>
  Uint8Array.from([0xff, 0xd8, ...parts.flat(), ...SCAN]);

describe("a JPG", () => {
  it.each([
    ["header", jpeg(JFIF)],
    ["camera notes", jpeg(EXIF)],
    ["Photoshop notes", jpeg(PHOTOSHOP)],
    ["all of them", jpeg(JFIF, EXIF, PHOTOSHOP)],
  ])("changes the %s in place", (_, file) => {
    expect(readDpi(file)).toBe(72);
    const made = writeDpi(file, 300);
    expect(made).toHaveLength(file.length);
    expect(readDpi(made)).toBe(300);
    expect([...made.subarray(-SCAN.length)]).toEqual(SCAN);
    expect(readDpi(file)).toBe(72);
  });

  it("changes every place, so that programs can't disagree", () => {
    const made = writeDpi(jpeg(JFIF, EXIF, PHOTOSHOP), 300);
    const [a, b] = [JFIF.length, JFIF.length + EXIF.length];
    /** Cuts out one of the parts. */
    const only = (from: number, to: number) =>
      jpeg([...made.subarray(2 + from, 2 + to)]);
    expect(readDpi(only(0, a))).toBe(300);
    expect(readDpi(only(a, b))).toBe(300);
    expect(readDpi(only(b, b + PHOTOSHOP.length))).toBe(300);
  });

  it("gets a header when it has none", () => {
    const file = jpeg();
    expect(readDpi(file)).toBeUndefined();
    expect(readDpi(writeDpi(file, 200))).toBe(200);
  });
});

describe("a PNG", () => {
  const start = [0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10];
  const head = pngChunk(
    "IHDR",
    Uint8Array.from([0, 0, 0, 1, 0, 0, 0, 1, 8, 0, 0, 0, 0]),
  );
  const data = pngChunk("IDAT", Uint8Array.from([1, 2, 3]));
  const end = pngChunk("IEND", new Uint8Array());
  const file = Uint8Array.from([...start, ...head, ...data, ...end]);

  it("gets one note, and only one", () => {
    expect(readDpi(file)).toBeUndefined();
    const once = writeDpi(file, 300);
    expect(readDpi(once)).toBe(300);
    const twice = writeDpi(once, 96);
    expect(readDpi(twice)).toBe(96);
    expect(twice).toHaveLength(once.length);
  });
});

it("knows what it can't change", () => {
  expect(isSupported(Uint8Array.from(codes("RIFF....WEBP")))).toBe(false);
  expect(isSupported(new Uint8Array())).toBe(false);
});

it("printSize turns pixels into centimeters", () => {
  expect(printSize({ width: 413, height: 531 }, 300)).toBe("3.5 × 4.5 cm");
  expect(printSize({ width: 1200, height: 1800 }, 72)).toBe("42.3 × 63.5 cm");
});
