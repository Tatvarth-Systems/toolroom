import { PDFDocument, PDFName } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { openDocument, saveDocument } from "../_kit/document";
import { makePdf, pageTexts } from "../_kit/fixtures";
import { matrixOf } from "./draw-marks";
import { inkFrom, smooth, type Mark } from "./marks";
import { stampPdf } from "./stamp";
import { testSupplies } from "./test-supplies";

const LOOK = { font: "sans", size: 12, color: "#ff0000" } as const;

/** Makes a text mark. */
const text = (line: string): Mark => ({
  kind: "text",
  lines: [line],
  x: 10,
  y: 20,
  ...LOOK,
});

/** Stamps a file and opens the result. */
const stamped = async (
  document: PDFDocument,
  stamps: Parameters<typeof stampPdf>[0]["stamps"],
) => {
  const [{ data }] = await stampPdf(
    {
      source: { file: new Blob([await saveDocument(document)]) },
      stamps,
      name: "out.pdf",
    },
    undefined,
    testSupplies,
  );
  return { data, document: await openDocument({ file: new Blob([data]) }) };
};

/** Lists the forms that a page shows. */
const formsOf = (document: PDFDocument, page: number) =>
  document
    .getPage(page)
    .node.Resources()!
    .lookup(PDFName.of("XObject"))!
    .toString();

describe("matrixOf", () => {
  it.each([
    [0, [10, 20], [110, 220]],
    [90, [110, 20], [10, 220]],
    [180, [110, 220], [10, 20]],
    [270, [10, 220], [110, 20]],
  ])(
    "finds the lower left and upper right corner of a page turned by %i",
    async (turn, low, high) => {
      const document = await PDFDocument.create();
      const page = document.addPage([500, 500]);
      page.setCropBox(10, 20, 100, 200);
      page.node.set(PDFName.of("Rotate"), document.context.obj(turn));
      const { matrix: m, size } = matrixOf(page);
      const [w, h] = turn % 180 ? [200, 100] : [100, 200];
      expect(size).toEqual({ width: w, height: h });
      expect([m[4], m[5]]).toEqual(low);
      expect([m[0] * w + m[2] * h + m[4], m[1] * w + m[3] * h + m[5]]).toEqual(
        high,
      );
    },
  );

  it("follows a page with larger units", async () => {
    const document = await PDFDocument.create();
    const page = document.addPage([100, 200]);
    page.node.set(PDFName.of("UserUnit"), document.context.obj(2));
    const { matrix, size } = matrixOf(page);
    expect(size).toEqual({ width: 200, height: 400 });
    expect(matrix).toEqual([0.5, 0, 0, 0.5, 0, 0]);
  });
});

describe("stampPdf", () => {
  it("stores marks that several pages share only once", async () => {
    const marks = [text("DRAFT")];
    const { document } = await stamped(await makePdf({ pages: 3 }), [
      { page: 0, marks },
      { page: 2, marks },
    ]);
    expect(formsOf(document, 0)).toBe(formsOf(document, 2));
    expect(document.getPage(1).node.Contents()!.toString()).not.toContain(
      "Mark0",
    );
    expect(await pageTexts(document)).toEqual(["Page 1", "Page 2", "Page 3"]);
  });

  it("keeps fields, links and bookmarks", async () => {
    const { document } = await stamped(
      await makePdf({
        pages: 2,
        fields: [0],
        links: [[0, 1]],
        bookmarks: true,
      }),
      [{ page: 0, marks: [text("1")] }],
    );
    expect(document.getForm().getTextField("name").getText()).toBe("value 1");
    expect(document.catalog.has(PDFName.of("Outlines"))).toBe(true);
  });

  it("closes what the code of the page left open", async () => {
    const source = await makePdf({ pages: 1 });
    const { context } = source;
    source
      .getPage(0)
      .node.set(
        PDFName.of("Contents"),
        context.register(context.stream("q 5 0 0 5 0 0 cm q 1 0 0 RG")),
      );
    const { data, document } = await stamped(source, [
      { page: 0, marks: [text("1")] },
    ]);
    expect(data.length).toBeGreaterThan(0);
    const parts = document.getPage(0).node.Contents()! as unknown as {
      asArray: () => never[];
    };
    const codes = parts.asArray().map((ref) =>
      new TextDecoder("latin1").decode(
        (
          document.context.lookup(ref) as unknown as {
            getContents: () => Uint8Array;
          }
        ).getContents(),
      ),
    );
    expect(codes[2].trim()).toBe("Q Q Q");
  });

  it("puts marks below the page when asked", async () => {
    const { document } = await stamped(await makePdf({ pages: 1 }), [
      { page: 0, marks: [text("1")], under: true, role: "Watermark" },
    ]);
    expect(await pageTexts(document)).toEqual(["Page 1"]);
  });
});

describe("drawings", () => {
  it("ends every bend at a point that was drawn", () => {
    const { start, bends } = smooth([
      [0, 0],
      [10, 5],
      [20, 0],
    ]);
    expect(start).toEqual([0, 0]);
    expect(bends.map(([, , end]) => end)).toEqual([
      [10, 5],
      [20, 0],
    ]);
  });

  it("fits the box of an ink mark to its strokes", () => {
    const mark = inkFrom(
      [
        [
          [5, 5],
          [15, 25],
        ],
      ],
      {
        stroke: "#000000",
        thickness: 1,
      },
    );
    expect(mark).toMatchObject({ x: 5, y: 5, width: 10, height: 20 });
    expect(mark.strokes[0]).toEqual([
      [0, 0],
      [1, 1],
    ]);
  });
});
