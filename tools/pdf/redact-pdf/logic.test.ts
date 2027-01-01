import { PDFRawStream } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { openDocument } from "../_kit/document";
import { makeFile, makePdf, pageTexts, textIn } from "../_kit/fixtures";
import { encodeGrayJpeg } from "../_kit/jpeg";
import { readStream } from "../_kit/stream-data";
import { name } from "../_kit/structure";
import { redactPdf, type RedactInput } from "./logic";

const jpeg = encodeGrayJpeg(new Uint8Array(64).fill(200), 8, 8, 0.8);

/** Redacts the second page of a small file and opens the result. */
const redact = async (settings: Partial<RedactInput> = {}) => {
  const { file, hidden } = await redactPdf({
    source: {
      file: await makeFile({
        pages: 3,
        fields: [0, 1],
        bookmarks: true,
        links: [[0, 1]],
      }),
    },
    pages: [{ page: 1, jpeg, width: 200, height: 300 }],
    covered: ["page 2"],
    keepBookmarks: false,
    name: "a.pdf",
    ...settings,
  });
  const document = await openDocument({ file: new Blob([file.data]) });
  return { document, hidden, text: await textIn(document) };
};

describe("redactPdf", () => {
  it("leaves nothing of a marked page in a list that all pages share", async () => {
    const source = await makePdf({ pages: 2 });
    const { context } = source;
    const secret = context.register(
      context.stream("BT (SECRET FORM TEXT) Tj ET", {
        Type: "XObject",
        Subtype: "Form",
        BBox: [0, 0, 9, 9],
      }),
    );
    const open = context.register(
      context.stream("BT (OPEN FORM TEXT) Tj ET", {
        Type: "XObject",
        Subtype: "Form",
        BBox: [0, 0, 9, 9],
      }),
    );
    const shared = context.register(
      context.obj({ XObject: { Secret: secret, Open: open } }),
    );
    source.getPages().forEach(({ node }, index) => {
      node.set(name("Resources"), shared);
      node.set(
        name("Contents"),
        context.register(context.stream(index ? "/Open Do" : "/Secret Do")),
      );
    });
    const { document, text } = await redact({
      source: { file: new Blob([await source.save()]) },
      pages: [{ page: 0, jpeg, width: 200, height: 300 }],
      covered: [],
    });
    const streams = document.context
      .enumerateIndirectObjects()
      .flatMap(([, object]) =>
        object instanceof PDFRawStream
          ? [new TextDecoder().decode(readStream(object).bytes)]
          : [],
      )
      .join("\n");
    expect(text + streams).toContain("OPEN FORM TEXT");
    expect(text + streams).not.toContain("SECRET FORM TEXT");
  });

  it("leaves nothing of a marked page but its picture", async () => {
    const { document, text, hidden } = await redact();
    expect(await pageTexts(document)).toEqual(["Page 1", "", "Page 3"]);
    expect(text).not.toContain("Page 2");
    expect(text).not.toContain("value 2");
    expect(text).toContain("value 1");
    expect(hidden).toEqual([]);
    expect(document.getPage(1).getSize()).toEqual({ width: 200, height: 300 });
  });

  it("drops the title and the bookmarks", async () => {
    const { document, text } = await redact();
    expect(document.context.trailerInfo.Info).toBeUndefined();
    expect(text).not.toContain("Page file");
    expect(text).not.toContain("Part 1");
  });

  it("keeps bookmarks when asked, and says when a covered text is among them", async () => {
    const { text, hidden } = await redact({
      keepBookmarks: true,
      covered: ["part 3", "value 1", "gone"],
    });
    expect(text).toContain("Part 1");
    expect(hidden).toEqual(["part 3", "value 1"]);
  });

  it("works when every page is a picture", async () => {
    const { text, document } = await redact({
      pages: [0, 1, 2].map((page) => ({ page, jpeg, width: 200, height: 300 })),
    });
    expect(document.getPageCount()).toBe(3);
    expect(text.trim()).toBe("");
  });
});
