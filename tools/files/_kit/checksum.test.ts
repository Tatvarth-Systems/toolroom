import { crc32 } from "node:zlib";
import { describe, expect, it } from "vitest";

import { checksumOf } from "./checksum";
import { equalFiles } from "./same-bytes";

describe("checksumOf", () => {
  it("is the same for a file and for its parts", async () => {
    const bytes = new Uint8Array(5_000_003).map((_, index) => index % 251);
    const file = new Blob([bytes]);
    const parts = [
      file.slice(0, 7),
      file.slice(7, 4_500_000),
      file.slice(4_500_000),
    ];
    const wanted = crc32(bytes).toString(16).toUpperCase().padStart(8, "0");
    expect(await checksumOf({ files: [file] })).toBe(wanted);
    expect(await checksumOf({ files: parts })).toBe(wanted);
    expect(await checksumOf({ files: [] })).toBe("00000000");
  });
});

describe("equalFiles", () => {
  it("compares sizes and every byte", async () => {
    const bytes = new Uint8Array(4_300_001).fill(3);
    const other = bytes.slice();
    other[4_300_000] = 4;
    expect(await equalFiles(new Blob([bytes]), new Blob([bytes]))).toBe(true);
    expect(await equalFiles(new Blob([bytes]), new Blob([other]))).toBe(false);
    expect(await equalFiles(new Blob(["ab"]), new Blob(["abc"]))).toBe(false);
    expect(await equalFiles(new Blob(), new Blob())).toBe(true);
  });
});
