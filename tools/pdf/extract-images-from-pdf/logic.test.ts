import { deflateSync } from "node:zlib";
import { PDFDocument, PDFRawStream } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { saveDocument } from "../_kit/document";
import { addIcc, hasIcc } from "../_kit/icc";
import { encodeGrayJpeg, readJpegHeader } from "../_kit/jpeg";
import {
  addPicturePage,
  drawPhoto,
  oneChannel,
} from "../_kit/picture-fixtures";
import { readName } from "../_kit/structure";
import { extractPictures } from "./logic";
import { isTiny, nameFiles } from "./names";

const [WIDTH, HEIGHT] = [120, 80];
const JPEG = encodeGrayJpeg(
  oneChannel(drawPhoto(WIDTH, HEIGHT)),
  WIDTH,
  HEIGHT,
  0.9,
);

/** Makes a file with a JPEG on two pages, a see-through JPEG and a picture without a format. */
const makeFile = async () => {
  const document = await PDFDocument.create();
  const { context } = document;
  const size = {
    Type: "XObject",
    Subtype: "Image",
    Width: WIDTH,
    Height: HEIGHT,
    BitsPerComponent: 8,
  };
  const profile = context.register(
    context.stream(new Uint8Array(200).fill(7), { N: 1 }),
  );
  /** Adds the photo again. */
  const addPhoto = (extra = {}) =>
    context.register(
      context.stream(JPEG, {
        ...size,
        ColorSpace: ["ICCBased", profile],
        Filter: "DCTDecode",
        ...extra,
      }),
    );
  const mask = context.register(
    context.stream(deflateSync(new Uint8Array(WIDTH * HEIGHT).fill(90)), {
      ...size,
      ColorSpace: "DeviceGray",
      Filter: "FlateDecode",
    }),
  );
  const plain = context.register(
    context.stream(deflateSync(drawPhoto(WIDTH, HEIGHT)), {
      ...size,
      ColorSpace: "DeviceRGB",
      Filter: "FlateDecode",
    }),
  );
  addPicturePage(document, addPhoto(), [100, 60]);
  addPicturePage(document, addPhoto(), [50, 30]);
  addPicturePage(document, addPhoto({ SMask: mask }), [100, 60]);
  addPicturePage(document, plain, [100, 60]);
  return new Blob([await saveDocument(document)]);
};

describe("extractPictures", () => {
  it("copies plain JPEGs once and puts the others on sheets", async () => {
    const { pictures, sheets } = await extractPictures({
      source: { file: await makeFile() },
    });
    expect(pictures.map(({ kind, pages }) => [kind, pages])).toEqual([
      ["jpeg", [0, 1]],
      ["drawn", [2]],
      ["drawn", [3]],
    ]);
    const [first] = pictures;
    if (first.kind !== "jpeg") throw new Error("Not a JPEG");
    expect(hasIcc(first.bytes)).toBe(true);
    expect(readJpegHeader(first.bytes)).toEqual(readJpegHeader(JPEG));
    expect(first.bytes.length).toBe(JPEG.length + 200 + 18);

    const drawn = await PDFDocument.load(sheets!);
    expect(drawn.getPages().map((page) => page.getSize())).toEqual([
      { width: WIDTH, height: HEIGHT },
      { width: WIDTH, height: HEIGHT },
    ]);
    const images = drawn.context
      .enumerateIndirectObjects()
      .filter(
        ([, object]) =>
          object instanceof PDFRawStream &&
          readName(object.dict, "Subtype") === "Image",
      );
    // Two pictures and one mask. The photo that was copied is gone.
    expect(images).toHaveLength(3);
  });

  it("says so when there is no picture", async () => {
    const document = await PDFDocument.create();
    document.addPage();
    await expect(
      extractPictures({
        source: { file: new Blob([await saveDocument(document)]) },
      }),
    ).rejects.toThrow("no pictures");
  });
});

describe("addIcc", () => {
  it("splits a long profile over several parts", () => {
    const long = addIcc(JPEG, new Uint8Array(70_000));
    expect(long.length).toBe(JPEG.length + 70_000 + 2 * 18);
    expect(readJpegHeader(long)).toEqual(readJpegHeader(JPEG));
  });
});

describe("names", () => {
  it("numbers pictures by page", () => {
    expect(
      nameFiles(
        [
          { kind: "jpeg", pages: [1, 4] },
          { kind: "drawn", pages: [1] },
          { kind: "jpeg", pages: [] },
        ],
        "stored",
        "leaflet",
        12,
      ),
    ).toEqual([
      "leaflet-page-02-1.jpg",
      "leaflet-page-02-2.png",
      "leaflet-other-1.jpg",
    ]);
  });

  it("knows lines and dots from pictures", () => {
    expect(isTiny({ width: 900, height: 2 })).toBe(true);
    expect(isTiny({ width: 64, height: 64 })).toBe(false);
  });
});
