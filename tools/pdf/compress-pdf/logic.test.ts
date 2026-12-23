import { PDFDocument } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { openDocument, saveDocument } from "../_kit/document";
import { makeFile, pageTexts } from "../_kit/fixtures";
import { encodeGrayJpeg } from "../_kit/jpeg";
import {
  addPicturePage,
  drawPhoto,
  oneChannel,
  pictureOf,
  testCodec,
} from "../_kit/picture-fixtures";
import { readNumber } from "../_kit/stream-data";
import { name, readName } from "../_kit/structure";
import { compressPdf } from "./logic";

const SIZE = 400;
const photo = drawPhoto(SIZE, SIZE);

/** Makes a file with one photo, stored without loss and shown at the given width in points. */
const makePhotoFile = async (shown: number, extra = {}) => {
  const document = await PDFDocument.create();
  const { context } = document;
  const picture = context.register(
    context.flateStream(photo, {
      Type: "XObject",
      Subtype: "Image",
      Width: SIZE,
      Height: SIZE,
      BitsPerComponent: 8,
      ColorSpace: "DeviceRGB",
      ...extra,
    }),
  );
  addPicturePage(document, picture, [shown, shown]);
  return document;
};

/** Saves a document as a file. */
const asBlob = async (document: PDFDocument) =>
  new Blob([await saveDocument(document)]);

/** Compresses a file and opens the result. */
const run = async (
  file: Blob,
  settings?: { dpi: number; quality: number },
  password?: string,
) => {
  const result = await compressPdf(
    { source: { file, password }, name: "out.pdf", settings },
    undefined,
    testCodec,
  );
  const { data } = result.file;
  return {
    ...result,
    size: data.length,
    document: await openDocument({ file: new Blob([data]) }),
  };
};

describe("compressPdf", () => {
  it("draws a picture again at the resolution its size on the page needs", async () => {
    const file = await asBlob(await makePhotoFile(72));
    const { document, size, changed } = await run(file, {
      dpi: 100,
      quality: 0.7,
    });
    const { dict } = pictureOf(document, 0);
    expect(readNumber(dict, "Width", 0)).toBe(100);
    expect(readName(dict, "Filter")).toBe("DCTDecode");
    expect(changed).toBe(1);
    expect(size).toBeLessThan(file.size / 5);
  });

  it("keeps all pixels of a picture that is shown large", async () => {
    const file = await asBlob(await makePhotoFile(190));
    const { document } = await run(file, { dpi: 150, quality: 0.7 });
    expect(readNumber(pictureOf(document, 0).dict, "Width", 0)).toBe(SIZE);
  });

  it("goes by the largest place when a picture is shown twice", async () => {
    const document = await makePhotoFile(20);
    const [ref] = document.context
      .enumerateIndirectObjects()
      .filter(([, object]) => object === pictureOf(document, 0))
      .map(([found]) => found);
    addPicturePage(document, ref, [144, 144]);
    const result = await run(await asBlob(document), {
      dpi: 100,
      quality: 0.7,
    });
    expect(readNumber(pictureOf(result.document, 0).dict, "Width", 0)).toBe(
      200,
    );
  });

  it("leaves see-through colors, stencils and well packed pictures alone", async () => {
    const keyed = await asBlob(
      await makePhotoFile(20, { Mask: [0, 0, 0, 0, 0, 0] }),
    );
    expect((await run(keyed, { dpi: 72, quality: 0.5 })).changed).toBe(0);

    const document = await PDFDocument.create();
    const jpeg = encodeGrayJpeg(oneChannel(photo), SIZE, SIZE, 0.3);
    const picture = document.context.register(
      document.context.stream(jpeg, {
        Type: "XObject",
        Subtype: "Image",
        Width: SIZE,
        Height: SIZE,
        BitsPerComponent: 8,
        ColorSpace: "DeviceGray",
        Filter: "DCTDecode",
      }),
    );
    addPicturePage(document, picture, [190, 190]);
    const kept = await run(await asBlob(document), { dpi: 150, quality: 0.9 });
    expect(kept.changed).toBe(0);
    expect(pictureOf(kept.document, 0).contents).toEqual(jpeg);
  });

  it("doesn't touch pictures when only tidying up, but drops doubles and private data", async () => {
    const document = await makePhotoFile(72);
    const { context } = document;
    const first = pictureOf(document, 0);
    addPicturePage(document, context.register(first.clone()), [72, 72]);
    document.catalog.set(
      name("PieceInfo"),
      context.register(context.stream(drawPhoto(100, 100), { Private: true })),
    );
    const file = await asBlob(document);
    const result = await run(file);
    expect(result.changed).toBe(0);
    expect(result.size).toBeLessThan(file.size * 0.52);
    expect(pictureOf(result.document, 0).contents).toEqual(first.contents);
    expect(pictureOf(result.document, 1)).toBe(pictureOf(result.document, 0));
  });

  it("keeps text, fields and bookmarks, and opens files with a password", async () => {
    const file = await makeFile({
      pages: 2,
      fields: [0],
      bookmarks: true,
      password: "secret",
    });
    const { document } = await run(file, { dpi: 72, quality: 0.5 }, "secret");
    expect(await pageTexts(document)).toEqual(["Page 1", "Page 2"]);
    expect(document.getForm().getTextField("name").getText()).toBe("value 1");
    expect(document.catalog.has(name("Outlines"))).toBe(true);
  });
});
