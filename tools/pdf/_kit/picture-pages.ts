import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFHexString,
  PDFRef,
  type PDFContext,
} from "@cantoo/pdf-lib";

import {
  openDocument,
  saveDocument,
  type OutputFile,
  type Source,
} from "./document";
import { readJpegHeader } from "./jpeg";
import {
  name,
  readStructure,
  readText,
  writeBookmarks,
  type Bookmark,
} from "./structure";

/** A page drawn as a picture, with the size it had in points. */
export type PicturePage = { jpeg: Uint8Array; width: number; height: number };

/** Adds a JPEG to a file as it is. */
export const registerJpeg = (context: PDFContext, jpeg: Uint8Array): PDFRef => {
  const header = readJpegHeader(jpeg)!;
  return context.register(
    context.stream(jpeg, {
      Type: "XObject",
      Subtype: "Image",
      Width: header.width,
      Height: header.height,
      BitsPerComponent: 8,
      ColorSpace: header.components === 1 ? "DeviceGray" : "DeviceRGB",
      Filter: "DCTDecode",
    }),
  );
};

/** Builds a PDF whose pages are pictures. Only the title and the bookmarks come from the old file, nothing else. */
export const buildPicturePages = async ({
  source,
  pages,
  name: fileName,
}: {
  source: Source;
  pages: readonly PicturePage[];
  name: string;
}): Promise<OutputFile[]> => {
  const old = await openDocument(source);
  const structure = readStructure(old);
  const document = await PDFDocument.create({ updateMetadata: false });
  const { context } = document;

  const refs = pages.map(({ jpeg, width, height }) => {
    const picture = registerJpeg(context, jpeg);
    const page = document.addPage([width, height]);
    page.node.set(name("Resources"), context.obj({ XObject: { P: picture } }));
    page.node.set(
      name("Contents"),
      context.register(
        context.flateStream(`q ${width} 0 0 ${height} 0 0 cm /P Do Q`),
      ),
    );
    return page.ref;
  });

  const places = new Map(
    structure.pages.map(({ page }, index) => [page.ref, refs[index]]),
  );
  /** Points bookmarks to the new pages. */
  const move = (bookmarks: readonly Bookmark[]): Bookmark[] =>
    bookmarks.map(({ title, target, children }) => {
      const page = target?.get(0);
      const place = page instanceof PDFRef ? places.get(page) : undefined;
      return {
        title,
        target: place && (context.obj([place, "Fit"]) as PDFArray),
        children: move(children),
      };
    });
  writeBookmarks(document, move(structure.bookmarks));

  const info = old.context.lookup(old.context.trailerInfo.Info);
  const title = info instanceof PDFDict && readText(info.lookup(name("Title")));
  if (title)
    context.trailerInfo.Info = context.register(
      context.obj({ Title: PDFHexString.fromText(title) }),
    );
  return [{ name: fileName, data: await saveDocument(document) }];
};
