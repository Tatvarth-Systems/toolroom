import { describe, expect, it } from "vitest";

import { dateFromName, isPicture, readPhotoDate } from "./photo-date";

/** Writes a number in four bytes. */
const four = (value: number): number[] =>
  [24, 16, 8, 0].map((shift) => (value >>> shift) & 255);
/** Builds a box of a video. */
const box = (name: string, content: number[]): number[] => [
  ...four(content.length + 8),
  ...new TextEncoder().encode(name),
  ...content,
];
/** Builds a video that was recorded at this time, in seconds. */
const video = (seconds: number, name = "a.mp4") =>
  new File(
    [
      Uint8Array.from([
        ...box("ftyp", four(1)),
        ...box("mdat", Array(500).fill(7)),
        ...box("moov", box("mvhd", [0, 0, 0, 0, ...four(seconds), 0, 0, 0, 0])),
      ]),
    ],
    name,
  );

describe("dateFromName", () => {
  it.each([
    ["IMG_20240309_174510.jpg", [2024, 2, 9, 17, 45, 10]],
    ["PXL_20240309_174510123.jpg", [2024, 2, 9, 17, 45, 10]],
    ["IMG-20240309-WA0001.jpg", [2024, 2, 9]],
    ["WhatsApp Image 2024-03-09 at 17.45.10.jpeg", [2024, 2, 9, 17, 45, 10]],
    ["Screenshot 2024-03-09 at 17.45.10.png", [2024, 2, 9, 17, 45, 10]],
    ["Screenshot 2024-03-09 at 8.15.00\u202fPM.png", [2024, 2, 9, 20, 15, 0]],
    ["Screenshot 2024-03-09 at 12.15.00 AM.png", [2024, 2, 9, 0, 15, 0]],
    ["VID_20240309.mp4", [2024, 2, 9]],
  ] as const)("reads %s", (name, [year, month, day, ...time]) => {
    expect(dateFromName(name)).toBe(
      new Date(
        year,
        month,
        day,
        time[0] ?? 0,
        time[1] ?? 0,
        time[2] ?? 0,
      ).getTime(),
    );
  });

  it.each([
    "IMG_4032.JPG",
    "120240309.jpg",
    "20241399.jpg",
    "2024.jpg",
    "20990101.jpg",
    "2024-0309.jpg",
  ])("finds nothing in %s", (name) =>
    expect(dateFromName(name)).toBeUndefined(),
  );
});

describe("videos and raw pictures", () => {
  it("reads when a video was recorded, wherever that is in the file", async () => {
    const time = Date.UTC(2024, 2, 9, 12) / 1000;
    expect(await readPhotoDate(video(time + 2_082_844_800))).toBe(time * 1000);
    expect(await readPhotoDate(video(0))).toBeUndefined();
    expect(
      await readPhotoDate(new File(["no video"], "a.mov")),
    ).toBeUndefined();
  });

  it("reads camera files that are built like a TIFF", async () => {
    const tiff = [
      ...[0x4d, 0x4d, 0, 42, 0, 0, 0, 8],
      ...[0, 1, 0x87, 0x69, 0, 4, 0, 0, 0, 1, 0, 0, 0, 26, 0, 0, 0, 0],
      ...[0, 1, 0x90, 0x03, 0, 2, 0, 0, 0, 20, 0, 0, 0, 44, 0, 0, 0, 0],
      ...new TextEncoder().encode("2024:03:09 17:45:10\0"),
    ];
    expect(
      await readPhotoDate(new File([Uint8Array.from(tiff)], "a.NEF")),
    ).toBe(new Date(2024, 2, 9, 17, 45, 10).getTime());
  });

  it("knows photos and videos by their endings", () => {
    expect(["a.HEIC", "a.cr3", "a.mts", "a.pdf", "jpg"].map(isPicture)).toEqual(
      [true, true, true, false, false],
    );
  });
});
