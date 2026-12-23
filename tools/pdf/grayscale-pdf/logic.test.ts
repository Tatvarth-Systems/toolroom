import { PDFDocument, PDFRawStream, rgb } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { openDocument, saveDocument } from "../_kit/document";
import { makeFile, makePdf, pageTexts } from "../_kit/fixtures";
import { readFunction, readNumbers } from "../_kit/functions";
import {
  addPicturePage,
  asDict,
  codeOf,
  drawPhoto,
  pictureOf,
  testCodec,
} from "../_kit/picture-fixtures";
import { readStream } from "../_kit/stream-data";
import { name, readArray, readDict, readName } from "../_kit/structure";
import { grayCode, grayPdf } from "./logic";

/** Runs the code changer on text. */
const change = async (code: string, resources = {}): Promise<string> => {
  const { context } = await PDFDocument.create();
  const result = grayCode(
    context,
    new TextEncoder().encode(code),
    asDict(context.obj(resources)),
  );
  return result ? new TextDecoder().decode(result) : code;
};

/** Turns a document gray and opens the result. */
const run = async (document: PDFDocument): Promise<PDFDocument> => {
  const file = new Blob([await saveDocument(document)]);
  const [{ data }] = await grayPdf(
    { source: { file }, name: "out.pdf" },
    undefined,
    testCodec,
  );
  return openDocument({ file: new Blob([data]) });
};

describe("grayCode", () => {
  it("changes plain colors and leaves gray ones and text alone", async () => {
    expect(await change("1 0 0 rg 0 0 1 RG 0.4 g (1 0 0 rg) Tj")).toBe(
      "0.299 g 0.114 G 0.4 g (1 0 0 rg) Tj",
    );
    expect(await change("0 0 0 1 k 0 0 0 0.5 K")).toBe("0 g 0.5 G");
  });

  it("follows color spaces by name, also through save and restore", async () => {
    const spot = {
      ColorSpace: {
        Spot: [
          "Separation",
          "Brand",
          "DeviceRGB",
          {
            FunctionType: 2,
            Domain: [0, 1],
            C0: [1, 1, 1],
            C1: [1, 0, 0],
            N: 1,
          },
        ],
      },
    };
    expect(await change("/Spot cs q 0 1 0 rg Q 0 scn", spot)).toBe(
      "0.299 g q 0.587 g Q 1 g",
    );
  });

  it("keeps patterns, and gives colored ones a gray", async () => {
    const resources = { ColorSpace: { P: ["Pattern", "DeviceRGB"] } };
    expect(await change("/Pattern cs /P1 scn", resources)).toBe(
      "/Pattern cs /P1 scn",
    );
    expect(await change("/P cs 1 0 0 /P1 scn", resources)).toBe(
      "/P cs 0.299 /P1 scn",
    );
  });

  it("rewrites a picture inside the code", async () => {
    const code = "q BI /W 1 /H 2 /CS /RGB /BPC 8 /F /AHx ID ff0000ffffff> EI Q";
    const changed = await change(code);
    expect(changed).toContain("/CS /G");
    expect(changed).not.toContain("ff0000ffffff");
    expect(changed.endsWith("EI Q")).toBe(true);
  });
});

describe("grayPdf", () => {
  it("turns text, drawings and comments gray and keeps the text", async () => {
    const document = await makePdf({ pages: 2, fields: [1], links: [[0, 1]] });
    document
      .getPage(0)
      .drawRectangle({ x: 0, y: 0, width: 9, height: 9, color: rgb(1, 0, 0) });
    const [link] = readArray(document.getPage(0).node, "Annots")!.asArray();
    asDict(document.context.lookup(link)).set(
      name("C"),
      document.context.obj([0, 0, 1]),
    );
    const result = await run(document);
    expect(await pageTexts(result)).toEqual(["Page 1", "Page 2"]);
    expect(await codeOf(result, 0)).toContain("0.299 g");
    expect(await codeOf(result, 0)).not.toMatch(/\brg\b/);
    const [changed] = readArray(result.getPage(0).node, "Annots")!.asArray();
    expect(
      readNumbers(readArray(asDict(result.context.lookup(changed)), "C")),
    ).toEqual([0.114]);
  });

  it("stores photos with one channel", async () => {
    const document = await PDFDocument.create();
    const { context } = document;
    addPicturePage(
      document,
      context.register(
        context.flateStream(drawPhoto(60, 40), {
          Type: "XObject",
          Subtype: "Image",
          Width: 60,
          Height: 40,
          BitsPerComponent: 8,
          ColorSpace: "DeviceRGB",
        }),
      ),
      [100, 60],
    );
    const picture = pictureOf(await run(document), 0);
    expect(readName(picture.dict, "ColorSpace")).toBe("DeviceGray");
    if (readName(picture.dict, "Filter") === "FlateDecode")
      expect(readStream(picture).bytes).toHaveLength(60 * 40);
  });

  it("turns gradients gray, wherever they are written", async () => {
    const document = await PDFDocument.create();
    const { context } = document;
    const page = document.addPage([200, 300]);
    page.node.set(
      name("Resources"),
      context.obj({
        Shading: {
          Sh: {
            ShadingType: 2,
            ColorSpace: "DeviceRGB",
            Coords: [0, 0, 100, 0],
            Function: {
              FunctionType: 2,
              Domain: [0, 1],
              C0: [1, 0, 0],
              C1: [1, 1, 1],
              N: 1,
            },
          },
        },
      }),
    );
    page.node.set(
      name("Contents"),
      context.register(context.flateStream("/Sh sh")),
    );
    const result = await run(document);
    const shading = readDict(
      readDict(readDict(result.getPage(0).node, "Resources"), "Shading"),
      "Sh",
    )!;
    expect(readName(shading, "ColorSpace")).toBe("DeviceGray");
    const color = readFunction(result.context, shading.get(name("Function")));
    expect(color([0])[0]).toBeCloseTo(0.299, 1);
    expect(color([1])[0]).toBeCloseTo(1, 2);
  });

  it("changes drawings that pages reuse", async () => {
    const document = await PDFDocument.create();
    const { context } = document;
    const form = context.register(
      context.flateStream("1 0 0 rg 0 0 5 5 re f", {
        Type: "XObject",
        Subtype: "Form",
        BBox: [0, 0, 5, 5],
      }),
    );
    addPicturePage(document, form, [1, 1]);
    const result = await run(document);
    const drawing = pictureOf(result, 0);
    expect(drawing).toBeInstanceOf(PDFRawStream);
    expect(new TextDecoder().decode(readStream(drawing).bytes)).toBe(
      "0.299 g 0 0 5 5 re f",
    );
  });

  it("copes with a page without any code", async () => {
    const [{ data }] = await grayPdf(
      { source: { file: await makeFile({ pages: 1 }) }, name: "a.pdf" },
      undefined,
      testCodec,
    );
    expect(data.length).toBeGreaterThan(100);
  });
});
