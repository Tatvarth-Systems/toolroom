import { describe, expect, it } from "vitest";

import type { PlacedFile } from "../_kit/types";
import { compareFolders } from "./compare";
import { countStates, filesToCopy, judge, tableRows } from "./logic";

/** Makes a file with some content. */
const place = (path: string, content: string, time = 0): PlacedFile => ({
  path,
  file: new File([content], path.split("/").pop()!, { lastModified: time }),
});
const left = [
  place("Photos/a.jpg", "same"),
  place("Photos/b.jpg", "old!", 5),
  place("Photos/sub/c.jpg", "moved away"),
  place("Photos/d.jpg", "not there"),
  place("Photos/caf\u00e9.jpg", "accent"),
  place("Photos/e.jpg", "longer than"),
];
const right = [
  place("Backup/a.jpg", "same"),
  place("Backup/b.jpg", "new?", 9),
  place("Backup/other/renamed.jpg", "moved away"),
  place("Backup/cafe\u0301.jpg", "accent"),
  place("Backup/e.jpg", "short"),
  place("Backup/f.jpg", "only here"),
];

describe("compareFolders", () => {
  it("finds what is missing, different, moved and extra", async () => {
    const { rows, failed } = await compareFolders({
      left,
      right,
      content: true,
    });
    expect(failed).toEqual([]);
    expect(countStates(rows)).toEqual({
      missing: 1,
      different: 2,
      moved: 1,
      extra: 1,
      same: 2,
    });
    expect(rows.find(({ state }) => state === "moved")).toMatchObject({
      path: "sub/c.jpg",
      movedTo: "other/renamed.jpg",
    });
    expect(
      filesToCopy(rows, left)
        .map(({ path }) => path)
        .sort(),
    ).toEqual(["b.jpg", "d.jpg", "e.jpg"]);
    const table = tableRows(rows, left, right);
    expect(table[0].slice(0, 4)).toEqual([
      "Missing in the second",
      "d.jpg",
      "9",
      "",
    ]);
    expect(table[1].at(-1)).toBe("The second is newer");
  });

  it("trusts names and sizes in the quick way", async () => {
    const { rows } = await compareFolders({ left, right, content: false });
    // Only the size tells here, so a changed file of equal size goes unnoticed.
    expect(countStates(rows)).toMatchObject({
      different: 1,
      same: 3,
      moved: 0,
    });
    const moved = await compareFolders({
      left: [place("A/1/x.txt", "x"), place("A/y.txt", "y")],
      right: [place("B/2/x.txt", "z"), place("B/y.txt", "y")],
      content: false,
    });
    expect(countStates(moved.rows)).toMatchObject({ moved: 1, same: 1 });
  });

  it("pairs each copy only once", async () => {
    const { rows } = await compareFolders({
      left: [place("A/1.txt", "x"), place("A/2.txt", "x"), place("A/k", "k")],
      right: [place("B/3.txt", "x"), place("B/k", "k")],
      content: true,
    });
    expect(countStates(rows)).toMatchObject({ moved: 1, missing: 1, extra: 0 });
  });

  it("goes on when a file can't be read", async () => {
    const broken = place("B/a", "same");
    broken.file.slice = () => {
      throw new DOMException("x", "NotReadableError");
    };
    const { rows, failed } = await compareFolders({
      left: [place("A/a", "same"), place("A/b", "b")],
      right: [broken, place("B/b", "b")],
      content: true,
    });
    expect(failed).toHaveLength(1);
    expect(rows).toHaveLength(1);
  });
});

describe("judge", () => {
  const none = { missing: 0, different: 0, moved: 0, extra: 0, same: 3 };

  it("calls a folder complete only if nothing is missing or unread", () => {
    expect(judge(none, 0).text).toBe("Both folders have the same files.");
    expect(judge({ ...none, moved: 1 }, 0).complete).toBe(true);
    expect(judge(none, 1).complete).toBe(false);
    expect(judge({ ...none, missing: 1200, different: 1 }, 0).text).toBe(
      "The second folder isn't complete: 1,200 files missing, 1 file different.",
    );
  });
});
