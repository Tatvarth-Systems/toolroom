import { describe, expect, it } from "vitest";

import { cameraTime, readPhotoDate, readPhotoDates } from "./photo-date";

/** Builds EXIF data whose camera part holds only the date a photo was taken. */
const exif = (date: string): number[] => [
  ...[0x4d, 0x4d, 0, 42, 0, 0, 0, 8],
  ...[0, 1, 0x87, 0x69, 0, 4, 0, 0, 0, 1, 0, 0, 0, 26, 0, 0, 0, 0],
  ...[0, 1, 0x90, 0x03, 0, 2, 0, 0, 0, 20, 0, 0, 0, 44, 0, 0, 0, 0],
  ...new TextEncoder().encode(`${date}\0`),
];

/** Builds the start of a JPEG with this date. */
const photo = (date: string, name = "a.jpg"): File => {
  const body = [0x45, 0x78, 0x69, 0x66, 0, 0, ...exif(date)];
  const length = body.length + 2;
  return new File(
    [
      Uint8Array.from([
        ...[0xff, 0xd8, 0xff, 0xe0, 0, 4, 1, 1],
        ...[0xff, 0xe1, length >> 8, length & 255, ...body],
        ...[0xff, 0xda, 0, 2, 9, 9],
      ]),
    ],
    name,
  );
};

describe("photo dates", () => {
  it("reads when a photo was taken", async () => {
    expect(await readPhotoDate(photo("2024:03:09 17:45:10"))).toBe(
      new Date(2024, 2, 9, 17, 45, 10).getTime(),
    );
  });

  it("gives nothing for other files, damaged ones and clocks never set", async () => {
    expect(await readPhotoDate(photo("0000:00:00 00:00:00"))).toBeUndefined();
    expect(await readPhotoDate(new File(["hello"], "a.jpg"))).toBeUndefined();
    expect(
      await readPhotoDate(photo("2024:03:09 17:45:10", "a.txt")),
    ).toBeUndefined();
    expect(cameraTime("soon")).toBeUndefined();
  });

  it("keeps the order of the files", async () => {
    const files = Array.from({ length: 30 }, (_, index) =>
      photo(`${2000 + index}:01:01 00:00:00`),
    );
    const dates = await readPhotoDates({ files });
    expect(dates.map((date) => new Date(date!).getFullYear())).toEqual(
      files.map((_, index) => 2000 + index),
    );
  });
});
