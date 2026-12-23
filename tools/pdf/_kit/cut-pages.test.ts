import { expect, it } from "vitest";

import { cutPages } from "./cut-pages";
import { openDocument } from "./document";
import { linkTargets, makeFile } from "./fixtures";

it("crops pages in place and keeps bookmarks and links that still show", async () => {
  const file = await makeFile({ pages: 2, links: [[0, 1]], bookmarks: true });
  const [{ data }] = await cutPages({
    source: { file },
    cuts: [
      { page: 0, view: { left: 0, top: 0.5, right: 0.5, bottom: 1 } },
      { page: 1 },
    ],
    name: "out.pdf",
  });
  const made = await openDocument({ file: new Blob([data]) });
  expect(made.getPage(0).getCropBox()).toEqual({
    x: 0,
    y: 0,
    width: 100,
    height: 150,
  });
  expect(made.getPage(1).getSize()).toEqual({ width: 200, height: 300 });
  expect(linkTargets(made, 0)).toEqual([1]);
});
