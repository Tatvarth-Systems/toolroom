import { describe, expect, it } from "vitest";

import { openDocument } from "../_kit/document";
import { makeFile, pageTexts } from "../_kit/fixtures";
import { readStructure } from "../_kit/structure";
import { mergePdfs, planMerge } from "./logic";

/** Gives every page the same size. */
const size = () => ({ width: 10, height: 20 });

describe("planMerge", () => {
  it("adds an empty page after an odd file, but not at the end", () => {
    const files = [
      { pages: [0, 1, 2], size },
      { pages: [4, 5], size },
      { pages: [0], size },
    ];
    expect(planMerge(files, true).map((pick) => "blank" in pick)).toEqual([
      false,
      false,
      false,
      true,
      false,
      false,
      false,
    ]);
    expect(planMerge(files, false)).toHaveLength(6);
  });
});

describe("mergePdfs", () => {
  it("joins the chosen pages of files, also locked ones", async () => {
    const [{ data, name }] = await mergePdfs({
      files: [
        {
          source: { file: await makeFile({ pages: 3, label: "A" }) },
          title: "a",
          pages: [2, 0],
        },
        {
          source: {
            file: await makeFile({ pages: 2, label: "B", password: "x" }),
            password: "x",
          },
          title: "b",
          pages: [0, 1],
        },
      ],
      fileBookmarks: true,
      newSheet: false,
      name: "all.pdf",
    });
    const merged = await openDocument({ file: new Blob([data]) });
    expect(name).toBe("all.pdf");
    expect(await pageTexts(merged)).toEqual(["A 3", "A 1", "B 1", "B 2"]);
    expect(readStructure(merged).bookmarks.map(({ title }) => title)).toEqual([
      "a",
      "b",
    ]);
  });

  it("can add the same file twice", async () => {
    const file = await makeFile({ pages: 1, fields: [0] });
    const part = { source: { file }, title: "a", pages: [0] };
    const [{ data }] = await mergePdfs({
      files: [part, part],
      fileBookmarks: false,
      newSheet: false,
      name: "x.pdf",
    });
    const merged = await openDocument({ file: new Blob([data]) });
    expect(merged.getPageCount()).toBe(2);
    expect(
      merged
        .getForm()
        .getFields()
        .map((field) => field.getName()),
    ).toEqual(["name", "name_2"]);
  });
});
