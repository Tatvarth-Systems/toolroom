import { PDFName } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { multiply } from "./content-code";
import { openDocument, saveDocument } from "./document";
import { countType, makePdf, textIn } from "./fixtures";
import { boxFromView } from "./placement";
import { buildSheets, moveBox } from "./sheets";

/** Applies a matrix to a point. */
const apply = (
  [a, b, c, d, e, f]: readonly number[],
  [x, y]: readonly [number, number],
) =>
  [a * x + c * y + e, b * x + d * y + f].map((n) => Math.round(n * 100) / 100);

describe("moveBox", () => {
  const from = { x: 10, y: 20, width: 100, height: 50 };

  it("keeps corners in place without a turn", () => {
    const matrix = moveBox(from, { x: 0, y: 0, width: 200, height: 100 }, 0);
    expect(apply(matrix, [10, 20])).toEqual([0, 0]);
    expect(apply(matrix, [110, 70])).toEqual([200, 100]);
  });

  it("turns clockwise", () => {
    const to = { x: 5, y: 5, width: 50, height: 100 };
    // The lower left corner goes to the upper left, then on to the upper and lower right.
    expect(apply(moveBox(from, to, 90), [10, 20])).toEqual([5, 105]);
    expect(apply(moveBox(from, to, 270), [10, 20])).toEqual([55, 5]);
    const flat = { x: 0, y: 0, width: 100, height: 50 };
    expect(apply(moveBox(from, flat, 180), [10, 20])).toEqual([100, 50]);
  });

  it("agrees with the way page parts are found", () => {
    // Four quarter turns end where they began.
    const unit = { x: 0, y: 0, width: 1, height: 1 };
    const quarter = moveBox(unit, unit, 90);
    const all = [1, 2, 3].reduce((sum) => multiply(sum, quarter), quarter);
    expect(apply(all, [0.25, 0.75])).toEqual([0.25, 0.75]);
    const part = boxFromView(unit, 90, {
      left: 0,
      top: 0,
      right: 0.5,
      bottom: 1,
    });
    expect(apply(quarter, [part.x, part.y])[0]).toBeLessThanOrEqual(0.5);
  });
});

describe("buildSheets", () => {
  it("puts pages with their field values on new sheets and drops the old pages", async () => {
    const document = await makePdf({
      pages: 3,
      fields: [0],
      links: [[0, 2]],
      bookmarks: true,
    });
    const source = { file: new Blob([await saveDocument(document)]) };
    const box = { x: 0, y: 0, width: 100, height: 150 };
    const [front, back] = await buildSheets({
      source,
      duplex: "DuplexFlipShortEdge",
      files: [
        {
          name: "a.pdf",
          sheets: [
            {
              width: 400,
              height: 300,
              items: [
                { page: 0, box },
                { page: 1, box: { ...box, x: 200 }, turn: 90 },
              ],
            },
          ],
        },
        {
          name: "b.pdf",
          sheets: [{ width: 400, height: 300, items: [{ page: 0, box }] }],
        },
      ],
    });
    const made = await openDocument({ file: new Blob([front.data]) });
    expect(made.getPageCount()).toBe(1);
    expect(made.getPage(0).getSize()).toEqual({ width: 400, height: 300 });
    expect(countType(made, "Page")).toBe(1);
    const text = await textIn(made);
    expect(text).toContain("Page 1");
    expect(text).toContain("Page 2");
    expect(text).toContain("value 1");
    expect(text).not.toContain("Page 3");
    expect(made.catalog.has(PDFName.of("Outlines"))).toBe(false);
    const other = await openDocument({ file: new Blob([back.data]) });
    expect(await textIn(other)).not.toContain("Page 2");
  });
});
