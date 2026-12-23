import { expect, it } from "vitest";

import { openDocument } from "../_kit/document";
import { countType, makeFile, pageTexts, textIn } from "../_kit/fixtures";
import { buildPages } from "../_kit/pages";
import { remainingPages } from "./logic";

it("keeps the other pages in order", () => {
  expect(remainingPages(5, [3, 0, 3])).toEqual([1, 2, 4]);
  expect(remainingPages(2, [0, 1])).toEqual([]);
  expect(remainingPages(2, [])).toEqual([0, 1]);
});

it("removes the deleted page from the file itself, not just from view", async () => {
  const [{ data }] = await buildPages({
    source: {
      file: await makeFile({
        pages: 3,
        label: "Salary",
        links: [[0, 1]],
        fields: [1],
        bookmarks: true,
      }),
    },
    picks: remainingPages(3, [1]).map((page) => ({ source: 0, page })),
    name: "out.pdf",
  });
  const result = await openDocument({ file: new Blob([data]) });
  expect(await pageTexts(result)).toEqual(["Salary 1", "Salary 3"]);
  expect(countType(result, "Page")).toBe(2);
  const text = await textIn(result);
  expect(text).not.toContain("Salary 2");
  expect(text).not.toContain("value 2");
});
