import { describe, expect, it } from "vitest";

import { openDocument } from "../_kit/document";
import { makeFile, pageTexts } from "../_kit/fixtures";
import { largestFit, splitPdf } from "./logic";
import { partsFromBookmarks, partsFromGroups, partsOfLength } from "./parts";

describe("parts", () => {
  it("cuts into equal lengths with a shorter end", () => {
    expect(partsOfLength(5, 2, "a.pdf")).toEqual([
      { name: "a-1-2.pdf", pages: [0, 1] },
      { name: "a-3-4.pdf", pages: [2, 3] },
      { name: "a-5.pdf", pages: [4] },
    ]);
  });

  it("names groups after their pages and keeps long names short", () => {
    const [short, long] = partsFromGroups(
      [[0, 1, 4], Array.from({ length: 60 }, (_, index) => index * 2)],
      "Report.PDF",
    );
    expect(short.name).toBe("Report-1-2,5.pdf");
    expect(long.name.length).toBeLessThan(60);
  });

  it("cuts at bookmarks, once for each page, with the pages before the first", () => {
    const bookmarks = [
      { title: "Costs: 2026/27", page: 4 },
      { title: "Intro", page: 1 },
      { title: "Same page", page: 1 },
      { title: "Gone", page: 99 },
    ];
    expect(partsFromBookmarks(bookmarks, 6, "a.pdf")).toEqual([
      { name: "1 Start.pdf", pages: [0] },
      { name: "2 Intro.pdf", pages: [1, 2, 3] },
      { name: "3 Costs 2026 27.pdf", pages: [4, 5] },
    ]);
    expect(partsFromBookmarks([], 6, "a.pdf")).toEqual([]);
  });
});

describe("largestFit", () => {
  it.each([
    [10, 7, 1],
    [10, 10, 3],
    [10, 1, 5],
    [1, 1, 1],
    [500, 123, 40],
  ])("of %i finds %i", async (most, answer, guess) => {
    let tries = 0;
    const { count } = await largestFit(
      most,
      async (length) => {
        tries += 1;
        return { fits: length <= answer, made: length };
      },
      guess,
    );
    expect(count).toBe(answer);
    expect(tries).toBeLessThan(20);
  });

  it("gives a single page when even that is too large", async () => {
    const { count } = await largestFit(
      8,
      async (length) => ({ fits: false, made: length }),
      4,
    );
    expect(count).toBe(1);
  });
});

describe("splitPdf", () => {
  it("makes a file for each part, also when parts share pages", async () => {
    const files = await splitPdf({
      source: { file: await makeFile({ pages: 4, links: [[0, 3]] }) },
      original: "a.pdf",
      parts: partsFromGroups(
        [
          [0, 1],
          [1, 3],
        ],
        "a.pdf",
      ),
    });
    const texts = await Promise.all(
      files.map(async ({ data }) =>
        pageTexts(await openDocument({ file: new Blob([data]) })),
      ),
    );
    expect(texts).toEqual([
      ["Page 1", "Page 2"],
      ["Page 2", "Page 4"],
    ]);
  });

  it("keeps parts under a size and loses no page", async () => {
    const source = { file: await makeFile({ pages: 30 }) };
    const all = await splitPdf({ source, original: "a.pdf", limit: 1e9 });
    expect(all).toHaveLength(1);
    const limit = Math.ceil(all[0].data.byteLength / 2);
    const files = await splitPdf({ source, original: "a.pdf", limit });
    expect(files.length).toBeGreaterThan(1);
    let pages = 0;
    for (const { data } of files) {
      expect(data.byteLength).toBeLessThanOrEqual(limit);
      pages += (await openDocument({ file: new Blob([data]) })).getPageCount();
    }
    expect(pages).toBe(30);
  });
});
