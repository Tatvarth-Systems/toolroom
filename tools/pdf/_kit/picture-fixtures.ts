import {
  PDFDict,
  PDFDocument,
  PDFRawStream,
  type PDFRef,
} from "@cantoo/pdf-lib";
import { JpegImage } from "pdfjs-dist/image_decoders/pdf.image_decoders.min.mjs";

import { encodeGrayJpeg } from "./jpeg";
import { shrinkPixels, toGrayPixels, type Codec } from "./pixels";
import { name, readDict } from "./structure";

/** Stands in for the browser in tests. It writes color pictures as gray ones, which is enough to measure them. */
export const testCodec: Codec = {
  read: async (jpeg, width, height) => {
    const image = new JpegImage();
    image.parse(jpeg);
    const data = image.getData({
      width: image.width,
      height: image.height,
      forceRGBA: true,
      isSourcePDF: true,
    });
    return shrinkPixels(
      { width: image.width, height: image.height, channels: 4, data },
      width,
      height,
    );
  },
  write: async (pixels, quality) => {
    const { data, width, height } = toGrayPixels(pixels);
    return encodeGrayJpeg(data, width, height, quality);
  },
};

/** Makes red, green and blue samples that look like a photo: soft shapes with some grain. */
export const drawPhoto = (width: number, height: number): Uint8Array =>
  Uint8Array.from({ length: width * height * 3 }, (_, index) => {
    const [x, y] = [
      Math.floor(index / 3) % width,
      Math.floor(index / 3 / width),
    ];
    const wave = Math.sin(x / 23 + (index % 3)) * 60 + Math.cos(y / 17) * 50;
    return 128 + wave + (((x * 31 + y * 17 + index * 7) * 2654435761) % 13);
  });

/** Takes one channel out of colored samples. */
export const oneChannel = (samples: Uint8Array): Uint8Array =>
  samples.filter((_, index) => index % 3 === 1);

/** Adds a page of 200 by 300 points that shows one picture at a given size, and any other code. */
export const addPicturePage = (
  document: PDFDocument,
  picture: PDFRef,
  [width, height]: readonly [number, number],
  code = "",
): void => {
  const { context } = document;
  const page = document.addPage([200, 300]);
  page.node.set(name("Resources"), context.obj({ XObject: { Im: picture } }));
  page.node.set(
    name("Contents"),
    context.register(
      context.flateStream(`${code} q ${width} 0 0 ${height} 10 10 cm /Im Do Q`),
    ),
  );
};

/** Finds the picture that a page shows. */
export const pictureOf = (
  document: PDFDocument,
  page: number,
): PDFRawStream => {
  const objects = readDict(
    readDict(document.getPage(page).node, "Resources"),
    "XObject",
  );
  const picture = objects?.lookup(name("Im"));
  if (picture instanceof PDFRawStream) return picture;
  throw new Error("The page shows no picture");
};

/** Reads the drawing code of a page as text. */
export const codeOf = async (
  document: PDFDocument,
  page: number,
): Promise<string> => {
  const { readPageCode } = await import("./page-code");
  const { readStructure } = await import("./structure");
  return new TextDecoder("latin1")
    .decode(readPageCode(readStructure(document).pages[page]))
    .trim();
};

/** Narrows an object to a dictionary, or fails. */
export const asDict = (object: unknown): PDFDict => {
  if (object instanceof PDFDict) return object;
  throw new Error("Not a dictionary");
};
