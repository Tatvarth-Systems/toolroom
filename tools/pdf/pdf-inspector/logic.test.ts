import { describe, expect, it } from "vitest";

import { makeFile } from "../_kit/fixtures";
import { makeDraft } from "../_kit/sample-checks";
import { extractAttachments, inspectPdf } from "./logic";
import { groupSizes, listPages, namePaper, siteOf } from "./report";

describe("inspectPdf", () => {
  it("reports what is in a file", async () => {
    const { data } = await makeDraft();
    const report = await inspectPdf({ source: { file: new Blob([data]) } });
    expect(report).toMatchObject({
      version: "1.7",
      language: "en",
      archive: "",
      fields: 3,
      comments: 3,
      bookmarks: 0,
      scripts: 0,
      links: [{ address: "https://www.example.com/", count: 1 }],
      attachments: [{ name: "prices.csv" }],
      signatures: [],
    });
    expect(report.lock).toBeUndefined();
    expect(report.fonts).toContainEqual({
      name: "Helvetica-Bold",
      kind: "Type 1",
      state: "missing",
      pages: [0],
    });
  });

  it("reads the lock and its limits", async () => {
    const file = await makeFile({ pages: 1, owner: "boss" });
    expect((await inspectPdf({ source: { file } })).lock).toMatchObject({
      printing: "none",
      copying: false,
    });
  });

  it("takes out attached files as they were", async () => {
    const { data } = await makeDraft();
    const [file] = await extractAttachments({
      source: { file: new Blob([data]) },
    });
    expect(file.name).toBe("prices.csv");
    expect(new TextDecoder().decode(file.data)).toContain("Chair,15");
  });
});

describe("report", () => {
  it("names and groups page sizes", () => {
    expect(namePaper({ width: 841.89, height: 595.28 })).toBe("A4");
    expect(namePaper({ width: 100, height: 100 })).toBeUndefined();
    const a4 = { width: 595.28, height: 841.89 };
    expect(
      groupSizes([{ width: 612, height: 792 }, a4, { ...a4, width: 595 }]),
    ).toMatchObject([
      { paper: "A4", pages: [1, 2] },
      { paper: "US Letter", pages: [0] },
    ]);
  });

  it("shortens long lists of pages and addresses", () => {
    expect(listPages([0, 1, 2, 6])).toBe("1-3, 7");
    expect(listPages(Array.from({ length: 20 }, (_, index) => index * 2))).toBe(
      "1, 3, 5, 7, 9 and 15 more",
    );
    expect(siteOf("https://www.example.com/a?b")).toBe("example.com");
    expect(siteOf("mailto:a@b.example?subject=x")).toBe("a@b.example");
    expect(siteOf("nonsense")).toBe("nonsense");
  });
});
