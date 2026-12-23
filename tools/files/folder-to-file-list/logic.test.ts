import { describe, expect, it } from "vitest";
import { read } from "xlsx";

import type { PlacedFile } from "../_kit/types";
import { drawTree, listFiles, type ColumnId, type ListOptions } from "./logic";
import { buildWorkbook } from "./workbook";

const time = new Date(2026, 10, 14, 18, 30).getTime();
/** Makes a file of some size. */
const place = (path: string, size: number, later = 0): PlacedFile => ({
  path,
  file: new File([new Uint8Array(size)], path.split("/").pop()!, {
    lastModified: time + later,
  }),
});
const files = [
  place("Trip/z.txt", 2048),
  place("Trip/Day 10/a #1.jpg", 100, 60_000),
  place("Trip/Day 2/b.jpg", 1),
];
/** Lists files as plain text. */
const list = (columns: ColumnId[], options: Partial<ListOptions> = {}) => {
  const { headers, rows } = listFiles(files, {
    columns: new Set(columns),
    unit: "KB",
    sort: "path",
    hideTop: true,
    ...options,
  });
  return [headers, ...rows.map((row) => row.map(({ text }) => text))];
};

describe("listFiles", () => {
  it("keeps folders together, in natural order", () => {
    expect(list(["number", "folder", "name", "size", "changed"])).toEqual([
      ["Number", "Name", "Folder", "Size (KB)", "Last changed"],
      ["1", "z.txt", "", "2", "2026-11-14 18:30"],
      ["2", "b.jpg", "Day 2", "1", "2026-11-14 18:30"],
      ["3", "a #1.jpg", "Day 10", "1", "2026-11-14 18:31"],
    ]);
  });

  it("sorts and shows whole paths", () => {
    expect(
      list(["path", "stem", "type"], { sort: "largest", hideTop: false }),
    ).toEqual([
      ["Name without ending", "Type", "Full path"],
      ["z", "TXT", "Trip/z.txt"],
      ["a #1", "JPG", "Trip/Day 10/a #1.jpg"],
      ["b", "JPG", "Trip/Day 2/b.jpg"],
    ]);
  });
});

describe("drawTree", () => {
  it("draws folders first", () => {
    expect(drawTree(files, true)).toBe(
      [
        "Trip/",
        "├── Day 2/",
        "│   └── b.jpg",
        "├── Day 10/",
        "│   └── a #1.jpg",
        "└── z.txt",
      ].join("\n"),
    );
    expect(drawTree(files, false)).toBe("Trip/\n├── Day 2/\n└── Day 10/");
  });
});

describe("buildWorkbook", () => {
  /** Builds a workbook and opens it again. */
  const sheet = (links: boolean) =>
    read(
      buildWorkbook(
        listFiles(files, {
          columns: new Set(["name", "size", "changed"]),
          unit: "bytes",
          sort: "path",
          hideTop: true,
        }),
        links,
      ),
      { cellNF: true },
    ).Sheets.Files;

  it("writes numbers and local times that Excel understands", () => {
    const cells = sheet(false);
    expect(cells.B2).toMatchObject({ t: "n", v: 2048 });
    expect(cells.C2.w).toBe("2026-11-14 18:30");
    expect(cells.A2.l).toBeUndefined();
  });

  it("links to files beside the list", () => {
    expect(sheet(true).A4.l?.Target).toBe("Trip/Day%2010/a%20%231.jpg");
  });
});
