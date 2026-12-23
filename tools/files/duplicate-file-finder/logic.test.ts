import { describe, expect, it } from "vitest";

import type { PlacedFile } from "../_kit/types";
import { findDuplicates } from "./find";
import {
  arrangeGroups,
  groupRows,
  looksLikeCopy,
  withoutCopies,
} from "./logic";

/** Makes a file with some content. */
const place = (path: string, content: BlobPart, age = 0): PlacedFile => ({
  path,
  file: new File([content], path.split("/").pop()!, {
    lastModified: Date.UTC(2026, 0, 1) - age,
  }),
});

/** Finds duplicates and sorts them, so that they can be compared. */
const find = async (files: PlacedFile[]) => {
  const { groups, ...rest } = await findDuplicates({
    files: files.map(({ file }) => file),
  });
  return {
    ...rest,
    groups: groups
      .map((group) => [...group].sort((a, b) => a - b))
      .sort((a, b) => a[0] - b[0]),
  };
};

describe("findDuplicates", () => {
  it("finds equal files whatever they are called", async () => {
    const files = [
      place("a.txt", "hello"),
      place("b/c.md", "hello"),
      place("d.txt", "world"),
      place("e.txt", "other size"),
      place("f.txt", "world"),
      place("g.txt", "hello"),
    ];
    expect(await find(files)).toEqual({
      groups: [
        [0, 1, 5],
        [2, 4],
      ],
      empty: 0,
      failed: [],
    });
  });

  it("notices a single different byte at every place that matters", async () => {
    const size = 5 * 1024 * 1024 + 3;
    const same = new Uint8Array(size).fill(7);
    const files = [place("0", same), place("1", same)];
    // Edges of the steps, and bytes behind the last group of four.
    for (const at of [
      0,
      16_383,
      16_384,
      278_527,
      278_528,
      size - 4,
      size - 1,
    ]) {
      const other = same.slice();
      other[at] = 8;
      files.push(place(String(at), other));
    }
    expect((await find(files)).groups).toEqual([[0, 1]]);
  });

  it("leaves out empty files and reports ones that can't be read", async () => {
    const broken = place("gone.txt", "hello");
    broken.file.slice = () =>
      ({
        arrayBuffer: () =>
          Promise.reject(new DOMException("x", "NotReadableError")),
      }) as unknown as Blob;
    const found = await find([
      place("a", ""),
      place("b", ""),
      place("c", "hello"),
      broken,
      place("d", "hello"),
    ]);
    expect(found.groups).toEqual([[2, 4]]);
    expect(found.empty).toBe(2);
    expect(found.failed).toHaveLength(1);
    expect(found.failed[0].name).toBe("gone.txt");
  });

  it("reports progress that never passes the total", async () => {
    const seen: [number, number][] = [];
    await findDuplicates(
      { files: [place("a", "xy"), place("b", "xz")].map(({ file }) => file) },
      (done, total) => seen.push([done, total]),
    );
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every(([done, total]) => done <= total && total === 4)).toBe(
      true,
    );
  });
});

describe("arrangeGroups", () => {
  const files = [
    place("Pics/beach (1).jpg", "1234", 500),
    place("Pics/beach.jpg", "1234", 100),
    place("Backup/beach.jpg", "1234", 50),
    place("x.txt", "a", 5),
    place("y.txt", "a", 9),
  ];
  const groups = [
    [3, 4],
    [0, 1, 2],
  ];
  /** Lists the kept file of each group. */
  const kept = (
    ...rest: [Parameters<typeof arrangeGroups>[2], Map<number, number>?]
  ) =>
    arrangeGroups(files, groups, rest[0], rest[1] ?? new Map()).map(
      ({ members }) => members[0],
    );

  it("follows the rule, largest waste first", () => {
    expect(kept("name")).toEqual([1, 4]);
    expect(kept("oldest")).toEqual([0, 4]);
    expect(kept("newest")).toEqual([2, 3]);
    expect(kept("first")).toEqual([2, 3]);
  });

  it("lets the visitor decide", () => {
    expect(kept("name", new Map([[0, 2]]))).toEqual([2, 4]);
  });

  it("leaves one of each, and lists all", () => {
    const arranged = arrangeGroups(files, groups, "name", new Map());
    expect(arranged[0].wasted).toBe(8);
    expect(withoutCopies(files, arranged).map(({ path }) => path)).toEqual([
      "Pics/beach.jpg",
      "y.txt",
    ]);
    const rows = groupRows(files, arranged);
    expect(rows).toHaveLength(6);
    expect(rows[1].slice(0, 5)).toEqual([
      "1",
      "Keep",
      "beach.jpg",
      "Pics",
      "4",
    ]);
  });
});

describe("looksLikeCopy", () => {
  it.each([
    "a (1).jpg",
    "a copy.txt",
    "a copy 2.txt",
    "a - Copy.docx",
    "a - Copy (2).docx",
    "Copy of a.xlsx",
    "a(3).pdf",
  ])("recognises %s", (name) => expect(looksLikeCopy(name)).toBe(true));
  it.each(["photocopy.pdf", "Report 2026.pdf", "copyright.txt", "copy.txt"])(
    "leaves %s alone",
    (name) => expect(looksLikeCopy(name)).toBe(false),
  );
});
