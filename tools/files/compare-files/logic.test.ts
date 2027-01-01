import { describe, expect, it } from "vitest";

import { compareFiles, hiddenReasons } from "./compare";
import { betterTool, hex, letter } from "./logic";

/** Compares two contents. */
const compare = (left: BlobPart, right: BlobPart) =>
  compareFiles({ left: new File([left], "a"), right: new File([right], "b") });

describe("compareFiles", () => {
  it("recognises equal files", async () => {
    expect(await compare("hello", "hello")).toMatchObject({
      same: true,
      different: 0,
      rows: [],
    });
    expect((await compare("", "")).same).toBe(true);
  });

  it("finds the places that differ, across pieces", async () => {
    const left = new Uint8Array(4 * 1024 * 1024 + 40);
    const right = left.slice();
    right[5] = 1;
    right[6] = 1;
    right[4 * 1024 * 1024 + 39] = 9;
    const found = await compare(left, right);
    expect(found).toMatchObject({ same: false, first: 5, different: 3 });
    expect(
      found.rows.map(({ offset, right: row }) => [offset, row.length]),
    ).toEqual([
      [0, 16],
      [4 * 1024 * 1024 + 32, 8],
    ]);
  });

  it("notices a file that ends too early", async () => {
    const found = await compare("hello", "hello world");
    expect(found).toMatchObject({ same: false, different: 0, common: 5 });
    expect(found.first).toBeUndefined();
  });

  it("stops listing after a while but counts on", async () => {
    const found = await compare(
      new Uint8Array(10_000),
      new Uint8Array(10_000).fill(1),
    );
    expect(found.rows).toHaveLength(100);
    expect(found.different).toBe(10_000);
  });
});

describe("hiddenReasons", () => {
  it("explains texts that look the same", () => {
    expect(hiddenReasons("a\r\nb", "a\nb")).toEqual([
      "line endings (Windows or Unix)",
    ]);
    expect(hiddenReasons("\ufeffa ", "a\n")).toEqual([
      "a mark at the start (BOM)",
      "spaces at the end of lines",
      "empty lines at the end",
    ]);
    expect(hiddenReasons("a \r\nb\nc\n", "a\nb\r\nc\n")).toEqual([
      "line endings (Windows or Unix)",
      "spaces at the end of lines",
    ]);
    expect(hiddenReasons("a\n", "b\n")).toBeUndefined();
    expect(hiddenReasons("a\r\nb", "a\nc")).toBeUndefined();
  });
});

describe("helpers", () => {
  it("writes bytes and suggests tools", () => {
    expect([hex(10), hex(255), hex(undefined)]).toEqual(["0A", "FF", "  "]);
    expect([letter(65), letter(0)]).toEqual(["A", "·"]);
    expect(betterTool("a.PDF", "b.pdf", false)?.slug).toBe("compare-pdf");
    expect(betterTool("a.md", "b.txt", true)?.slug).toBe("diff-checker");
    expect(betterTool("a.bin", "b.txt", false)).toBeUndefined();
  });
});
