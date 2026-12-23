import { PDFDocument } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { assemble, reshape, type Pick } from "./assemble";
import { openDocument } from "./document";
import {
  countType,
  linkTargets,
  makeFile,
  makePdf,
  pageTexts,
  reopen,
  textIn,
  type FixtureOptions,
} from "./fixtures";
import { readStructure } from "./structure";

/** Makes and reads a file in one step. */
const read = async (options: FixtureOptions) =>
  readStructure(await openDocument({ file: await makeFile(options) }));

/** Picks pages of the first file. */
const pick = (...pages: number[]): Pick[] =>
  pages.map((page) => ({ source: 0, page }));

/** Lists field names with their values. */
const fieldValues = (document: PDFDocument) =>
  document
    .getForm()
    .getFields()
    .map((field) => [
      field.getName(),
      document.getForm().getTextField(field.getName()).getText(),
    ]);

describe("assemble", () => {
  it("takes the chosen pages in order", async () => {
    const result = await reopen(
      await assemble([await read({ pages: 5 })], pick(3, 0)),
    );
    expect(await pageTexts(result)).toEqual(["Page 4", "Page 1"]);
  });

  it("leaves nothing of the other pages in the file, even when links led to them", async () => {
    const source = await read({
      pages: 4,
      links: [
        [0, 1],
        [0, 2],
      ],
      bookmarks: true,
      fields: [0, 2],
    });
    const result = await reopen(await assemble([source], pick(0, 1)));
    const text = await textIn(result);
    expect(text).toContain("Page 1");
    expect(text).not.toContain("Page 3");
    expect(text).not.toContain("value 3");
    expect(countType(result, "Page")).toBe(2);
    expect(linkTargets(result, 0)).toEqual([1]);
    expect(readStructure(result).bookmarks.map(({ title }) => title)).toEqual([
      "Part 1",
      "Part 2",
    ]);
    expect(fieldValues(result)).toEqual([["name.0", "value 1"]]);
  });

  it("joins files, their bookmarks and form fields of the same name", async () => {
    const files = await Promise.all([
      read({ pages: 2, label: "A", fields: [0], bookmarks: true }),
      read({ pages: 1, label: "B", fields: [0] }),
    ]);
    const result = await reopen(
      await assemble(
        files,
        [
          { source: 0, page: 0 },
          { source: 0, page: 1 },
          { source: 1, page: 0 },
        ],
        { titles: ["a.pdf", "b.pdf"] },
      ),
    );
    expect(await pageTexts(result)).toEqual(["A 1", "A 2", "B 1"]);
    expect(fieldValues(result)).toEqual([
      ["name", "value 1"],
      ["name_2", "value 1"],
    ]);
    const { bookmarks, pages } = readStructure(result);
    expect(bookmarks.map(({ title }) => title)).toEqual(["a.pdf", "b.pdf"]);
    expect(bookmarks[0].children).toHaveLength(2);
    expect(bookmarks[1].target?.get(0)).toBe(pages[2].page.ref);
  });

  it("repeats a page with its filled form shown but not doubled", async () => {
    const result = await reopen(
      await assemble([await read({ pages: 1, fields: [0] })], pick(0, 0)),
    );
    expect(await pageTexts(result)).toEqual(["Page 1", "Page 1"]);
    expect(fieldValues(result)).toHaveLength(1);
    expect(result.getPage(1).node.Annots()?.size()).toBe(1);
  });

  it("turns pages, adds empty ones and keeps the title", async () => {
    const result = await reopen(
      await assemble(
        [await read({ pages: 2 })],
        [
          { source: 0, page: 1, turn: 270 },
          { blank: true, width: 100, height: 150 },
        ],
      ),
    );
    expect(result.getPage(0).getRotation().angle).toBe(270);
    expect(result.getPage(1).getSize()).toEqual({ width: 100, height: 150 });
    expect(result.getTitle()).toBe("Page file");
  });

  it("keeps sizes that pages take over from the page tree", async () => {
    const document = await makePdf({ pages: 2 });
    const tree = document.catalog.Pages();
    for (const page of document.getPages()) {
      tree.set(
        page.node.keys().find((key) => key.decodeText() === "MediaBox")!,
        page.node.MediaBox(),
      );
      page.node.delete(
        page.node.keys().find((key) => key.decodeText() === "MediaBox")!,
      );
    }
    const source = readStructure(
      await openDocument({ file: new Blob([await document.save()]) }),
    );
    const result = await reopen(await assemble([source], pick(1)));
    expect(result.getPage(0).getSize()).toEqual({ width: 200, height: 300 });
  });
});

describe("reshape", () => {
  it("reorders in place, keeping links and fields", async () => {
    const source = await read({
      pages: 3,
      links: [[0, 2]],
      fields: [1],
      bookmarks: true,
    });
    const result = await reopen(await reshape(source, pick(2, 1, 0)));
    expect(await pageTexts(result)).toEqual(["Page 3", "Page 2", "Page 1"]);
    expect(linkTargets(result, 2)).toEqual([0]);
    expect(fieldValues(result)).toEqual([["name", "value 2"]]);
    expect(readStructure(result).bookmarks).toHaveLength(3);
    expect(countType(result, "Page")).toBe(3);
  });

  it("can be used again and again on one opened file", async () => {
    const source = await read({ pages: 3, links: [[0, 1]] });
    for (const page of [0, 1, 2]) {
      const part = await reopen(await reshape(source, pick(page)));
      expect(await pageTexts(part)).toEqual([`Page ${page + 1}`]);
      expect(countType(part, "Page")).toBe(1);
    }
  });
});

describe("locked files", () => {
  it("open with the right password only, and come out without one", async () => {
    const file = await makeFile({ pages: 2, fields: [0], password: "secret" });
    await expect(openDocument({ file })).rejects.toThrow();
    await expect(openDocument({ file, password: "no" })).rejects.toThrow();
    const source = readStructure(
      await openDocument({ file, password: "secret" }),
    );
    const result = await reopen(await reshape(source, pick(1, 0)));
    expect(result.isEncrypted).toBe(false);
    expect(await pageTexts(result)).toEqual(["Page 2", "Page 1"]);
    expect(fieldValues(result)).toEqual([["name", "value 1"]]);
  });

  it("open without a password when only the owner is protected", async () => {
    const file = await makeFile({ pages: 1, owner: "boss" });
    expect((await openDocument({ file })).getPageCount()).toBe(1);
  });
});
