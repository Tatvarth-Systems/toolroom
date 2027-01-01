import { describe, expect, it } from "vitest";

import { gatherFiles } from "./gather";

/** Makes a file with a place. */
const placed = (path: string, content: string, lastModified = 1) => ({
  path,
  file: new File([content], path.split("/").pop()!, { lastModified }),
});
/** Lists the places. */
const paths = (files: readonly { path: string }[]) =>
  files.map(({ path }) => path);

describe("gatherFiles", () => {
  it("keeps files of the same name from different places", () => {
    const first = [placed("report.pdf", "a")];
    const both = gatherFiles(first, [placed("report.pdf", "other")]);
    expect(paths(both)).toEqual(["report.pdf", "report (2).pdf"]);
    expect(
      paths(gatherFiles([], [placed("a.txt", "1"), placed("a.txt", "22")])),
    ).toEqual(["a.txt", "a (2).txt"]);
  });

  it("replaces a file or folder that is added again", () => {
    expect(
      paths(gatherFiles([placed("a.txt", "a")], [placed("a.txt", "a")])),
    ).toEqual(["a.txt"]);
    const again = gatherFiles(
      [placed("Trip/a.jpg", "a"), placed("Trip/b.jpg", "b")],
      [placed("Trip/a.jpg", "a"), placed("Trip/b.jpg", "changed", 2)],
    );
    expect(paths(again)).toEqual(["Trip/a.jpg", "Trip/b.jpg"]);
    expect(again[1].file.size).toBe(7);
  });

  it("keeps another folder of the same name apart", () => {
    expect(
      paths(
        gatherFiles(
          [placed("Trip/a.jpg", "a")],
          [placed("Trip/a.jpg", "other"), placed("Trip/c/d.jpg", "d")],
        ),
      ),
    ).toEqual(["Trip/a.jpg", "Trip (2)/a.jpg", "Trip (2)/c/d.jpg"]);
  });
});
