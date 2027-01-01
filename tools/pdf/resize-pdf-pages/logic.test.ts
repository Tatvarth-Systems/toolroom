import { PDFArray, PDFDict } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { openDocument } from "../_kit/document";
import { linkTargets, makeFile, makePdf, textIn } from "../_kit/fixtures";
import { readNumbers } from "../_kit/functions";
import { paperSize } from "../_kit/paper";
import { name, readArray } from "../_kit/structure";
import { resizePages } from "./logic";
import { addEdges, changePaper, toSheet } from "./plan";

const SMALL = { width: 200, height: 300 };

describe("changePaper", () => {
  const paper = { width: 400, height: 800 };

  it("fits, fills or keeps the content", () => {
    const options = { paper, matchPage: true, margin: 0 };
    expect(changePaper(SMALL, { ...options, fit: "whole" }).scale).toBe(2);
    expect(changePaper(SMALL, { ...options, fit: "fill" }).scale).toBeCloseTo(
      8 / 3,
    );
    expect(changePaper(SMALL, { ...options, fit: "keep" }).scale).toBe(1);
  });

  it("always ends up with the wanted paper", () => {
    for (const fit of ["whole", "fill", "keep"] as const) {
      const change = changePaper(SMALL, {
        paper,
        matchPage: true,
        margin: 20,
        fit,
      });
      const sheet = toSheet(SMALL, 0, change);
      expect(sheet.width).toBeCloseTo(400);
      expect(sheet.height).toBeCloseTo(800);
    }
  });

  it("turns the paper for pages that lie", () => {
    const wide = { width: 300, height: 200 };
    const options = { paper, margin: 0, fit: "whole" } as const;
    const lying = changePaper(wide, { ...options, matchPage: true });
    expect(toSheet(wide, 0, lying).width).toBeCloseTo(800);
    const standing = changePaper(wide, { ...options, matchPage: false });
    expect(toSheet(wide, 0, standing).width).toBeCloseTo(400);
  });
});

describe("addEdges", () => {
  const edges = { top: 10, right: 20, bottom: 30, left: 40 };

  it("makes the paper larger", () => {
    const sheet = toSheet(SMALL, 0, addEdges(SMALL, edges, false));
    expect(sheet.width).toBeCloseTo(260);
    expect(sheet.height).toBeCloseTo(340);
    expect(sheet.items[0].box.x).toBeCloseTo(40);
    expect(sheet.items[0].box.y).toBeCloseTo(30);
  });

  it("or makes the content smaller", () => {
    const change = addEdges(SMALL, edges, true);
    expect(change.scale).toBeCloseTo(0.7);
    expect(toSheet(SMALL, 0, change).width).toBeCloseTo(200);
  });
});

describe("resizePages", () => {
  it("scales content, links and fields together", async () => {
    const file = await makeFile({
      pages: 2,
      links: [[0, 1]],
      fields: [0],
      bookmarks: true,
    });
    const change = changePaper(SMALL, {
      paper: { width: 400, height: 600 },
      matchPage: true,
      fit: "whole",
      margin: 0,
    });
    const [{ data }] = await resizePages({
      source: { file },
      pages: [change, undefined],
      name: "out.pdf",
    });
    const made = await openDocument({ file: new Blob([data]) });
    expect(made.getPage(0).getSize()).toEqual({ width: 400, height: 600 });
    expect(made.getPage(1).getSize()).toEqual({ width: 200, height: 300 });
    expect(await textIn(made)).toContain("Page 1");
    expect(linkTargets(made, 0)).toEqual([1]);
    expect(made.getForm().getTextField("name").getText()).toBe("value 1");
    const boxes = (
      readArray(made.getPage(0).node, "Annots")?.asArray() ?? []
    ).map((entry) =>
      readNumbers(readArray(made.context.lookup(entry, PDFDict), "Rect")),
    );
    expect(boxes).toContainEqual([20, 20, 100, 100]);
  });

  it("reaches the wanted size on pages with larger units", async () => {
    const source = await makePdf({ pages: 1 });
    source.getPage(0).node.set(name("UserUnit"), source.context.obj(2));
    const change = changePaper(
      { width: 400, height: 600 },
      {
        paper: { width: 400, height: 600 },
        matchPage: true,
        fit: "whole",
        margin: 0,
      },
    );
    const [{ data }] = await resizePages({
      source: { file: new Blob([await source.save()]) },
      pages: [change],
      name: "out.pdf",
    });
    const made = await openDocument({ file: new Blob([data]) });
    expect(made.getPage(0).getSize()).toEqual({ width: 400, height: 600 });
    expect(made.getPage(0).node.has(name("UserUnit"))).toBe(false);
  });

  it("moves link targets with the content", async () => {
    const document = await makePdf({ pages: 2 });
    const { context } = document;
    document.catalog.set(
      name("OpenAction"),
      context.obj([document.getPage(0).ref, "XYZ", 10, 200, 2]),
    );
    const change = changePaper(SMALL, {
      paper: { width: 400, height: 600 },
      matchPage: true,
      fit: "whole",
      margin: 0,
    });
    const [{ data }] = await resizePages({
      source: { file: new Blob([await document.save()]) },
      pages: [change, change],
      name: "out.pdf",
    });
    const made = await openDocument({ file: new Blob([data]) });
    const target = made.catalog.lookup(name("OpenAction"), PDFArray);
    expect(readNumbers(target).slice(2)).toEqual([20, 400, 2]);
  });
});

it("knows paper in points", () => {
  expect(paperSize("a4").width).toBeCloseTo(595.28, 1);
});
