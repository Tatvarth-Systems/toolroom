import { describe, expect, it } from "vitest";

import { DEFAULT_OPTIONS, renameFiles, type RenameOptions } from "./logic";

/** Renames files and returns only the new paths. */
const rename = (
  paths: string[],
  options: Partial<RenameOptions>,
  dates = paths.map((_, index) => new Date(2026, 0, index + 1, 9, 5).getTime()),
) => renameFiles({ paths, dates, options: { ...DEFAULT_OPTIONS, ...options } });

/** Lists the new paths. */
const names = (...input: Parameters<typeof rename>) =>
  rename(...input).items.map(({ to }) => to);

describe("renameFiles", () => {
  it("changes nothing by default, even names that other systems refuse", () => {
    const paths = ["a.txt", "b/c.TAR.GZ", ".env", "odd?.txt", "end. .txt"];
    expect(names(paths, {})).toEqual(paths);
  });

  it("numbers in natural order and keeps folders and endings", () => {
    expect(
      names(["t/IMG_10.JPG", "t/IMG_2.JPG", "t/IMG_1.JPG"], {
        pattern: "Goa {n}",
        ending: "lower",
        digits: 3,
      }),
    ).toEqual(["t/Goa 003.jpg", "t/Goa 002.jpg", "t/Goa 001.jpg"]);
  });

  it("starts again in every folder", () => {
    expect(
      names(["a/x.txt", "a/y.txt", "b/z.txt"], {
        pattern: "{folder} {n}",
        perFolder: true,
        start: 5,
        digits: 1,
      }),
    ).toEqual(["a/a 5.txt", "a/a 6.txt", "b/b 5.txt"]);
  });

  it("numbers by date and writes dates", () => {
    const dates = [new Date(2025, 4, 6, 18, 7, 9), new Date(2024, 0, 2)];
    expect(
      names(
        ["b.jpg", "a.jpg"],
        { pattern: "{n} {date} {time} {day}", order: "date" },
        dates.map((date) => date.getTime()),
      ),
    ).toEqual([
      "02 2025-05-06 18.07.09 06.jpg",
      "01 2024-01-02 00.00.00 02.jpg",
    ]);
  });

  it("finds and replaces, also with patterns", () => {
    expect(names(["DSC_12.jpg"], { find: "dsc_", replace: "Beach " })).toEqual([
      "Beach 12.jpg",
    ]);
    expect(names(["DSC_12.jpg"], { find: "dsc_", matchCase: true })).toEqual([
      "DSC_12.jpg",
    ]);
    expect(
      names(["Rao, Asha.pdf"], {
        find: "(\\w+), (\\w+)",
        replace: "$2 $1",
        regex: true,
      }),
    ).toEqual(["Asha Rao.pdf"]);
  });

  it("keeps old names and explains a broken pattern", () => {
    const { items, error } = rename(["a.txt"], { find: "(", regex: true });
    expect(error).toMatch(/pattern/i);
    expect(items).toEqual([{ from: "a.txt", to: "a.txt" }]);
  });

  it("changes letters and spaces, in any script", () => {
    expect(
      names(["my summer  photo.JPG", "छुट्टी की फोटो.jpg"], {
        letters: "title",
        spaces: "hyphen",
      }),
    ).toEqual(["My-Summer-Photo.JPG", "छुट्टी-की-फोटो.jpg"]);
  });

  it("tells clashes apart and says so", () => {
    const { items } = rename(["a.txt", "b.txt", "c/a.txt"], {
      pattern: "Same",
    });
    expect(items.map(({ to }) => to)).toEqual([
      "Same.txt",
      "Same (2).txt",
      "c/Same.txt",
    ]);
    expect(items.map(({ note }) => Boolean(note))).toEqual([
      false,
      true,
      false,
    ]);
  });

  it("never moves a file and never leaves it without a name", () => {
    expect(names(["a/x.txt"], { pattern: "../up" })).toEqual(["a/.._up.txt"]);
    expect(names(["a/x.txt"], { pattern: "1:2" })).toEqual(["a/1_2.txt"]);
    expect(names(["a/x.txt"], { pattern: " " })).toEqual(["a/x.txt"]);
    expect(names(["a/x.tar.gz"], { pattern: "Backup" })).toEqual([
      "a/Backup.tar.gz",
    ]);
  });
});
