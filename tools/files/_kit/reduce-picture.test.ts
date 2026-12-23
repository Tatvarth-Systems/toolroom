import { describe, expect, it } from "vitest";

import { readOrientation } from "@/tools/security/_kit/image-parts";

import { withoutExif } from "./reduce-picture";

/** Makes a JPEG segment. */
const segment = (marker: number, body: readonly number[]) => [
  ...[0xff, marker, 0, body.length + 2],
  ...body,
];

describe("withoutExif", () => {
  const start = [0xff, 0xd8];
  const profile = segment(0xe2, [...Buffer.from("ICC_PROFILE\0"), 1, 1, 9]);
  const scan = [...segment(0xda, [1, 1, 0, 0, 63, 0]), 5, 6, 7, 0xff, 0xd9];
  const exif = segment(0xe1, [
    ...Buffer.from("Exif\0\0MM"),
    ...[0, 42, 0, 0, 0, 8, 0, 1, 1, 0x12, 0, 3, 0, 0, 0, 1, 0, 3, 0, 0],
    ...[0, 0, 0, 0],
  ]);

  it("takes off only the EXIF part and tells the orientation", () => {
    const result = withoutExif(
      Uint8Array.from([...start, ...exif, ...profile, ...scan]),
    );
    expect(result.plain.flatMap((part) => [...part])).toEqual([
      ...start,
      ...profile,
      ...scan,
    ]);
    expect(readOrientation(result.exif!)).toBe(3);
  });

  it("leaves a picture without EXIF as it is", () => {
    const bytes = Uint8Array.from([...start, ...profile, ...scan]);
    const result = withoutExif(bytes);
    expect(result.exif).toBe(undefined);
    expect(result.plain.flatMap((part) => [...part])).toEqual([...bytes]);
  });
});
