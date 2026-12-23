import { describe, expect, it } from "vitest";

import type { PlacedFile } from "../_kit/types";
import { folderFor, organizePhotos, type OrganizeOptions } from "./logic";

const time = new Date(2024, 2, 9, 17, 45, 10).getTime();
const changed = new Date(2020, 11, 31).getTime();
const files: PlacedFile[] = [
  "a/IMG_1.jpg",
  "b/IMG_1.jpg",
  "c/IMG-20230105-WA0003.jpg",
  "c/old.png",
  "c/notes/list.pdf",
].map((path) => ({
  path,
  file: new File(["x"], path.split("/").pop()!, { lastModified: changed }),
}));

/** Sorts the photos and returns their new paths. */
const sort = (options: Partial<OrganizeOptions> = {}) =>
  organizePhotos(files, [time, time], {
    layout: "month",
    guess: false,
    stamp: false,
    ...options,
  });

describe("organizePhotos", () => {
  it("uses the best date and keeps everything", () => {
    const { files: placed, counts } = sort();
    expect(placed.map(({ path }) => path)).toEqual([
      "2024/2024-03/IMG_1.jpg",
      "2024/2024-03/IMG_1 (2).jpg",
      "2023/2023-01/IMG-20230105-WA0003.jpg",
      "No date/old.png",
      "Other files/c/notes/list.pdf",
    ]);
    expect(counts).toEqual({
      taken: 2,
      name: 1,
      changed: 0,
      none: 1,
      other: 1,
    });
  });

  it("can fall back to the last change and put the date into names", () => {
    const { files: placed } = sort({
      guess: true,
      stamp: true,
      layout: "year",
    });
    expect(placed[0].path).toBe("2024/2024-03-09 17.45.10 IMG_1.jpg");
    expect(placed[3].path).toBe("2020/2020-12-31 00.00.00 old.png");
  });

  it("offers different folders", () => {
    expect(
      (["month-name", "day", "flat"] as const).map((one) =>
        folderFor(time, one),
      ),
    ).toEqual(["2024/03 March", "2024/2024-03/2024-03-09", "2024-03"]);
  });
});
