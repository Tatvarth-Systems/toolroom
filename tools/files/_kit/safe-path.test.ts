import { describe, expect, it } from "vitest";

import { decodeName } from "./name-encoding";
import {
  isProgram,
  isSystemFile,
  safePath,
  splitName,
  uniquePaths,
} from "./safe-path";
import { buildTree, findRows, startClosed, treeRows } from "./tree";
import { suggestName, zipName } from "./zip-name";

describe("safePath", () => {
  it.each([
    ["a/b.txt", "a/b.txt"],
    ["../../etc/passwd", "etc/passwd"],
    ["/abs/x", "abs/x"],
    ["C:\\Users\\me\\x.txt", "Users/me/x.txt"],
    ["a/con.txt", "a/_con.txt"],
    ["what?.txt ", "what_.txt"],
    ["dots...", "dots"],
    ["photo\u202egpj.exe", "photogpj.exe"],
    ["..", "unnamed"],
    ["दस्तावेज़/फ़ाइल.pdf", "दस्तावेज़/फ़ाइल.pdf"],
  ])("cleans %s", (path, clean) => expect(safePath(path)).toBe(clean));

  it("shortens names that no disk takes, keeping the ending", () => {
    const name = safePath(`${"क".repeat(300)}.pdf`);
    expect(new TextEncoder().encode(name).length).toBeLessThanOrEqual(240);
    expect(name.endsWith(".pdf")).toBe(true);
  });
});

describe("uniquePaths", () => {
  it("numbers files with the same path, whatever the capitals", () => {
    expect(
      uniquePaths(["a.b/c", "A.b/C", "x.txt", "x (2).txt", "x.txt"]),
    ).toEqual(["a.b/c", "A.b/C (2)", "x.txt", "x (2).txt", "x (3).txt"]);
  });

  it("stays fast with thousands of equal names", () => {
    const made = uniquePaths(Array.from({ length: 20_000 }, () => "a.txt"));
    expect(new Set(made).size).toBe(20_000);
  });
});

describe("names", () => {
  it("splits off the ending", () => {
    expect(splitName("a.tar.gz")).toEqual(["a.tar", ".gz"]);
    expect(splitName(".env")).toEqual([".env", ""]);
  });

  it("knows system files and programs", () => {
    expect(isSystemFile("__MACOSX/a/._b.txt")).toBe(true);
    expect(isSystemFile("a/.DS_Store")).toBe(true);
    expect(isSystemFile("a/notes.txt")).toBe(false);
    expect(isProgram("Invoice.pdf.EXE")).toBe(true);
    expect(isProgram("index.js")).toBe(false);
  });

  it("reads names without a stated encoding", () => {
    const utf8 = new TextEncoder().encode("फोटो.jpg");
    expect(decodeName(utf8, "auto")).toBe("फोटो.jpg");
    expect(decodeName(Uint8Array.of(0x81, 0x2e), "auto")).toBeUndefined();
    expect(decodeName(Uint8Array.of(0x93, 0xfa), "shift_jis")).toBe("日");
  });

  it("suggests names for a ZIP", () => {
    const file = new File([], "x");
    expect(suggestName([])).toBe("files");
    expect(suggestName([{ path: "cv.pdf", file }])).toBe("cv");
    expect(
      suggestName([
        { path: "Trip/a", file },
        { path: "Trip/b/c", file },
      ]),
    ).toBe("Trip");
    expect(zipName(" my:files.zip ", "x")).toBe("my_files.zip");
    expect(zipName("", "x")).toBe("x.zip");
  });
});

describe("tree", () => {
  const items = [
    { id: 0, path: "T/Day 10/a.txt", size: 5 },
    { id: 1, path: "T/Day 2/b.txt", size: 7 },
    { id: 2, path: "T/z.txt", size: 1 },
    { id: 3, path: "T/Empty", size: 0, folder: true },
  ];

  it("adds up folders and sorts numbers as people do", () => {
    const rows = treeRows(buildTree(items), new Set());
    expect(rows.map(({ name }) => name)).toEqual([
      "T",
      "Day 2",
      "b.txt",
      "Day 10",
      "a.txt",
      "Empty",
      "z.txt",
    ]);
    expect(rows[0]).toMatchObject({ size: 13, count: 3, ids: [0, 1, 2, 3] });
  });

  it("hides what is in closed folders and finds files by words", () => {
    expect(treeRows(buildTree(items), new Set(["T/"]))).toHaveLength(1);
    expect(findRows(items, "day B").map(({ ids }) => ids[0])).toEqual([1]);
  });

  it("starts long lists with closed folders, but opens a single outer one", () => {
    const tree = buildTree(items);
    expect(startClosed(tree, 4).size).toBe(0);
    expect([...startClosed(tree, 500)].sort()).toEqual([
      "T/Day 10/",
      "T/Day 2/",
      "T/Empty/",
    ]);
  });
});
