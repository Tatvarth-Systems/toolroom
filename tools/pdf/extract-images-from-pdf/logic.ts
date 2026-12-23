import {
  PDFArray,
  PDFBool,
  PDFRawStream,
  type PDFContext,
} from "@cantoo/pdf-lib";

import { crc32 } from "@/tools/data/_table/zip";

import { readColorSpace } from "../_kit/color-space";
import {
  openDocument,
  saveDocument,
  type Report,
  type Source,
} from "../_kit/document";
import { readNumbers } from "../_kit/functions";
import { addIcc, hasIcc } from "../_kit/icc";
import { readJpegHeader } from "../_kit/jpeg";
import type { Picture } from "../_kit/pictures";
import { Problem } from "../_kit/problems";
import { readShownPictures } from "../_kit/shrink";
import { filtersOf, readNumber, readStream } from "../_kit/stream-data";
import { name, readArray, readStructure } from "../_kit/structure";

/** A picture found in the file. */
export type FoundPicture = {
  width: number;
  height: number;
  /** Pages that show it, counted from 0. */
  pages: number[];
} & (
  | { kind: "jpeg"; bytes: Uint8Array<ArrayBuffer> }
  /** Has to be drawn, from this page of the helper file. */
  | { kind: "drawn"; sheet: number }
);

export type FoundPictures = {
  pictures: FoundPicture[];
  /** A PDF with one page for each picture that no other program could open as it is stored. */
  sheets?: Uint8Array<ArrayBuffer>;
};

/** Reads the color profile that a file keeps beside a picture. */
const readProfile = (
  context: PDFContext,
  { dict }: PDFRawStream,
): Uint8Array | undefined => {
  const space = context.lookup(dict.get(name("ColorSpace")));
  const profile = space instanceof PDFArray ? space.lookup(1) : undefined;
  return profile instanceof PDFRawStream
    ? readStream(profile).bytes
    : undefined;
};

/** Gives the JPEG inside a file as it is, if it looks right on its own. */
const readPlainJpeg = (
  context: PDFContext,
  { stream }: Picture,
): Uint8Array<ArrayBuffer> | undefined => {
  const { dict } = stream;
  if (!filtersOf(dict).some(({ filter }) => filter.startsWith("DCT")))
    return undefined;
  const { bytes, format, settings } = readStream(stream);
  const header = readJpegHeader(bytes);
  if (format !== "jpeg" || !header || ![1, 3].includes(header.components))
    return undefined;
  const decode = readNumbers(readArray(dict, "Decode"));
  if (
    dict.has(name("SMask")) ||
    dict.has(name("Mask")) ||
    decode.some((value, index) => value !== index % 2) ||
    readNumber(settings, "ColorTransform", 1) === 0
  )
    return undefined;
  const named = dict.get(name("ColorSpace"));
  if (named) {
    const { kind } = readColorSpace(context, named);
    if (kind !== (header.components === 1 ? "gray" : "rgb")) return undefined;
    const profile = readProfile(context, stream);
    if (profile && !hasIcc(bytes)) return addIcc(bytes, profile);
  }
  // A copy of its own, since the bytes are part of the whole file.
  return bytes.slice();
};

/** Tells pictures apart that are stored more than once. */
const fingerprint = (context: PDFContext, { stream }: Picture): string => {
  const mask = context.lookup(stream.dict.get(name("SMask")));
  return [
    stream.dict.get(name("Width")),
    stream.dict.get(name("Height")),
    stream.dict.get(name("ImageMask")),
    stream.contents.length,
    crc32(stream.contents),
    mask instanceof PDFRawStream ? crc32(mask.contents) : "",
  ].join(" ");
};

/** Finds every picture in a file once, with the pages that show it. */
export const extractPictures = async (
  { source }: { source: Source },
  report?: Report,
): Promise<FoundPictures> => {
  const document = await openDocument(source);
  const { context } = document;
  const structure = readStructure(document);
  const shown = readShownPictures(structure).filter(
    ({ picture }) => !picture.isMask,
  );
  const groups = new Map<string, { picture: Picture; pages: Set<number> }>();
  shown.forEach(({ picture, use }, index) => {
    report?.(index, shown.length);
    const key = fingerprint(context, picture);
    const group = groups.get(key) ?? { picture, pages: new Set<number>() };
    use?.pages.forEach((page) => group.pages.add(page));
    groups.set(key, group);
  });

  const drawn: Picture[] = [];
  const pictures = [...groups.values()]
    .map(({ picture, pages }): FoundPicture => {
      const base = {
        width: picture.width,
        height: picture.height,
        pages: [...pages].sort((a, b) => a - b),
      };
      let bytes: Uint8Array<ArrayBuffer> | undefined;
      try {
        bytes = readPlainJpeg(context, picture);
      } catch {
        // An odd one is drawn instead, which forgives more.
      }
      if (bytes) return { ...base, kind: "jpeg", bytes };
      drawn.push(picture);
      return { ...base, kind: "drawn", sheet: drawn.length - 1 };
    })
    .sort((a, b) => (a.pages[0] ?? Infinity) - (b.pages[0] ?? Infinity));
  if (!pictures.length)
    throw new Problem(
      "There are no pictures in this file. Charts and logos are often drawn with lines and shapes instead; PDF to Images can save the page they are on.",
    );
  if (!drawn.length) return { pictures };

  // The rest of the file is dropped, so that only the pictures are left to be drawn.
  for (let page = document.getPageCount() - 1; page >= 0; page -= 1)
    document.removePage(page);
  for (const key of document.catalog.keys())
    if (!["Type", "Pages"].includes(key.decodeText()))
      document.catalog.delete(key);
  for (const { ref, stream, width, height } of drawn) {
    const { dict } = stream;
    // A picture can belong to a layer that is switched off.
    dict.delete(name("OC"));
    const isStencil = dict.lookup(name("ImageMask")) === PDFBool.True;
    const page = document.addPage([width, height]);
    page.node.set(name("Resources"), context.obj({ XObject: { P: ref } }));
    page.node.set(
      name("Contents"),
      context.register(
        context.flateStream(
          `q ${isStencil ? "0 g " : ""}${width} 0 0 ${height} 0 0 cm /P Do Q`,
        ),
      ),
    );
  }
  return { pictures, sheets: await saveDocument(document) };
};
