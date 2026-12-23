import { describe, expect, it } from "vitest";

import { crc32 } from "@/tools/data/_table/zip";

import { encodeGrayJpeg } from "../_kit/jpeg";
import { setDpi } from "../_kit/picture-dpi";
import { checkSize, pictureName, pixelSize, planLong } from "./logic";

const A4 = { width: 595.28, height: 841.89, turn: 0 };

describe("pixelSize", () => {
  it("turns points into pixels", () => {
    expect(pixelSize(A4, 300)).toEqual([2480, 3508]);
    expect(pixelSize({ width: 0.1, height: 0.1 }, 72)).toEqual([1, 1]);
  });
});

describe("pictureName", () => {
  it("adds zeros so that files sort by page", () => {
    expect(pictureName("report", 6, 120, "jpg")).toBe("report-page-007.jpg");
    expect(pictureName("letter", 0, 1, "webp")).toBe("letter.webp");
  });
});

describe("planLong", () => {
  it("stacks pages and centers narrow ones", () => {
    const sizes = [A4, { width: 297.64, height: 100, turn: 0 }];
    expect(planLong(sizes, [0, 1], 72)).toEqual({
      width: 595,
      height: 942,
      places: [
        { page: 0, left: 0, top: 0 },
        { page: 1, left: 149, top: 842 },
      ],
    });
  });
});

describe("checkSize", () => {
  it("knows how long each format can be", () => {
    expect(checkSize(1000, 20_000, "webp")).toContain("16,383");
    expect(checkSize(1000, 20_000, "jpg")).toBeUndefined();
    expect(checkSize(1000, 70_000, "png")).toBeUndefined();
  });
});

describe("setDpi", () => {
  it("writes the density into a JPEG", () => {
    const jpeg = Uint8Array.from(encodeGrayJpeg(new Uint8Array(64), 8, 8, 0.9));
    const marked = setDpi(jpeg.slice(), 300);
    if (jpeg[3] === 0xe0)
      expect([...marked.subarray(13, 18)]).toEqual([1, 1, 44, 1, 44]);
    else expect(marked).toEqual(jpeg);
  });

  it("adds a valid density chunk to a PNG", () => {
    const png = new Uint8Array(60);
    png[0] = 0x89;
    const marked = setDpi(png, 300);
    const view = new DataView(marked.buffer);
    expect(marked.length).toBe(81);
    expect(new TextDecoder().decode(marked.subarray(37, 41))).toBe("pHYs");
    expect(view.getUint32(41)).toBe(11811);
    expect(view.getUint32(50)).toBe(crc32(marked.subarray(37, 50)));
  });
});
