import { expect, it } from "vitest";

import { cleanName, removeMetadata } from "./logic";

/** Builds a JPEG with some segments, each a marker and a text. */
const jpeg = (...segments: [number, string][]) =>
  Uint8Array.from([
    0xff,
    0xd8,
    ...segments.flatMap(([marker, text]) => [
      0xff,
      marker,
      0,
      text.length + 2,
      ...Array.from(text, (char) => char.charCodeAt(0)),
    ]),
    0xff,
    0xd9,
  ]);

it("says what it removed, once per kind", () => {
  const { data, removed } = removeMetadata(
    jpeg([0xfe, "one"], [0xfe, "two"], [0xed, "Photoshop"], [0xdb, "table"]),
  );
  expect(removed).toEqual(["Text notes", "Captions and credits (IPTC)"]);
  expect(data).toEqual(jpeg([0xdb, "table"]));
});

it("finds nothing the second time, even when the turn of the picture stays", () => {
  const tiff =
    "MM\0*\0\0\0\b\0\x02\x01\x12\0\x03\0\0\0\x01\0\x06\0\0\x01\x0f\0\x02\0\0\0\x04Cam\0\0\0\0\0";
  const first = removeMetadata(jpeg([0xe1, `Exif\0\0${tiff}`]));
  expect(first.removed).toHaveLength(1);
  const second = removeMetadata(first.data);
  expect(second.removed).toEqual([]);
  expect(second.data).toEqual(first.data);
});

it("names files", () => {
  expect(cleanName("IMG_20260314.JPG", false, 1)).toBe(
    "IMG_20260314-clean.JPG",
  );
  expect(cleanName("IMG_20260314.JPG", true, 3)).toBe("photo-3.jpg");
  expect(cleanName("scan", false, 1)).toBe("scan-clean");
});
