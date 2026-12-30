import { crc32 } from "node:zlib";
import { PDFDocument } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { listZip, unpackZip } from "@/tools/files/_kit/zip-read";
import { splitImage } from "@/tools/security/_kit/image-parts";

import { planDummies, readSize, SMALLEST, type DummyKind } from "./logic";
import { makeDummies, makeDummy } from "./make";

const block = new Uint8Array(4 * 1024 * 1024).map((_, index) => index * 7);
/** Makes a file and reads it. */
const make = async (kind: DummyKind, size: number) =>
  new Uint8Array(await makeDummy(kind, size, block).arrayBuffer());

const KINDS = Object.keys(SMALLEST) as DummyKind[];

describe("makeDummy", () => {
  it.each(KINDS)("makes %s files of exactly every size", async (kind) => {
    const least = SMALLEST[kind];
    // Small sizes one by one, then around the borders of the filling.
    const sizes = [
      ...Array.from({ length: 80 }, (_, index) => least + index),
      ...[65_000, 65_536, 65_655, 66_000, 130_655, 1_000_000],
      ...[4_194_404, 4_194_416, 8_388_708, 8_388_732, 8_388_733, 10_000_001],
    ];
    for (const size of sizes)
      expect(makeDummy(kind, size, block).size, `${kind} ${size}`).toBe(size);
  });

  it("refuses sizes that are too small", () => {
    for (const kind of ["pdf", "jpg", "png", "zip"] as const)
      expect(() => makeDummy(kind, SMALLEST[kind] - 1, block)).toThrow(
        /at least/,
      );
  });

  it("makes PNG files whose chunks are all right", async () => {
    for (const size of [200, 211, 4_194_420, 8_388_740, 12_582_999]) {
      const bytes = await make("png", size);
      const view = new DataView(bytes.buffer);
      let at = 8;
      let last = "";
      while (at < bytes.length) {
        const length = view.getUint32(at);
        const body = bytes.subarray(at + 4, at + 8 + length);
        last = String.fromCharCode(...body.subarray(0, 4));
        expect(view.getUint32(at + 8 + length)).toBe(crc32(body));
        at += length + 12;
      }
      expect([at, last]).toEqual([size, "IEND"]);
    }
  });

  it("makes JPG files that can be read to the end", async () => {
    for (const size of [1000, 65_700, 66_190, 130_660, 3_000_000]) {
      const { parts } = splitImage(await make("jpg", size));
      expect(parts.at(-1)?.end).toBe(size);
      expect(parts.at(-1)?.name).toBe("EOI");
    }
  });

  it("makes PDFs that open", async () => {
    const file = await PDFDocument.load(await make("pdf", 5_000_000), {
      throwOnInvalidObject: true,
    });
    expect(file.getPageCount()).toBe(1);
  });

  it("makes ZIPs that unpack", async () => {
    const file = new File([await make("zip", 9_000_000)], "a.zip");
    // The end of the archive has to state exactly where its directory lies, or strict programs refuse it.
    const end = new DataView(await file.slice(-22).arrayBuffer());
    expect(end.getUint32(12, true) + end.getUint32(16, true) + 22).toBe(
      file.size,
    );
    const { entries } = await listZip({ file });
    expect(entries).toHaveLength(1);
    const [made] = await unpackZip({ source: { file }, indexes: [0] });
    expect(made.data.size).toBe(entries[0].size);
  });
});

describe("makeDummies", () => {
  it("makes files around a limit, random or with zeros", async () => {
    const files = planDummies("bin", 5000, "5KB", "all");
    expect(files).toEqual([
      { name: "test-5KB-minus-1-byte.bin", size: 4999 },
      { name: "test-5KB.bin", size: 5000 },
      { name: "test-5KB-plus-1-byte.bin", size: 5001 },
    ]);
    const made = await makeDummies({ kind: "bin", files, zeros: true });
    expect(made.map(({ data }) => data.size)).toEqual([4999, 5000, 5001]);
    const bytes = new Uint8Array(await made[0].data.arrayBuffer());
    expect(bytes.every((byte) => byte === 0)).toBe(true);
  });
});

describe("readSize", () => {
  it("counts in thousands or in 1,024s", () => {
    expect(readSize("5", "MB", 1024)).toBe(5_242_880);
    expect(readSize("2.5", "MB", 1000)).toBe(2_500_000);
    expect(readSize("1,000", "bytes", 1000)).toBe(1000);
    expect(["", "-1", "x"].map((text) => readSize(text, "KB", 1000))).toEqual([
      undefined,
      undefined,
      undefined,
    ]);
  });
});
