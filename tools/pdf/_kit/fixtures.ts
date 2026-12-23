import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFRef,
  PDFString,
  StandardFonts,
  type PDFObject,
} from "@cantoo/pdf-lib";

import { openDocument, saveDocument } from "./document";
import { name, writeBookmarks } from "./structure";

/** Settings for a small PDF made in a test. */
export type FixtureOptions = {
  pages: number;
  /** Written on each page before its number, to tell files apart. */
  label?: string;
  /** Adds a text field called "name" on every page listed, each holding "value N". */
  fields?: readonly number[];
  /** Links from one page index to another. */
  links?: readonly [number, number][];
  /** A bookmark for every page. */
  bookmarks?: boolean;
  password?: string;
  owner?: string;
};

/** Makes a PDF for tests: page N says "label N" and is 200 by 300 points. */
export const makePdf = async ({
  pages,
  label = "Page",
  fields = [],
  links = [],
  bookmarks,
  password,
  owner,
}: FixtureOptions): Promise<PDFDocument> => {
  const document = await PDFDocument.create({ updateMetadata: false });
  const { context } = document;
  document.setTitle(`${label} file`);
  const font = await document.embedFont(StandardFonts.Helvetica);
  for (let index = 0; index < pages; index += 1) {
    const page = document.addPage([200, 300]);
    page.drawText(`${label} ${index + 1}`, { x: 20, y: 250, size: 14, font });
    if (fields.includes(index)) {
      const field = document
        .getForm()
        .createTextField(fields.length > 1 ? `name.${index}` : "name");
      field.setText(`value ${index + 1}`);
      field.addToPage(page, { x: 20, y: 20, width: 100, height: 20, font });
    }
  }
  const all = document.getPages();
  for (const [from, to] of links)
    all[from].node.addAnnot(
      context.register(
        context.obj({
          Type: "Annot",
          Subtype: "Link",
          Rect: [10, 10, 50, 50],
          Dest: [all[to].ref, "Fit"],
        }),
      ),
    );
  if (bookmarks)
    writeBookmarks(
      document,
      all.map((page, index) => ({
        title: `Part ${index + 1}`,
        target: context.obj([page.ref, "Fit"]) as PDFArray,
        children: [],
      })),
    );
  if (password || owner)
    document.encrypt({
      userPassword: password,
      ownerPassword: owner ?? password,
      permissions: { printing: false, copying: false },
    });
  return document;
};

/** Makes a PDF for tests as a file. */
export const makeFile = async (options: FixtureOptions): Promise<Blob> =>
  new Blob([await (await makePdf(options)).save()]);

/** Saves a PDF and opens it again, so that tests see what a reader would. */
export const reopen = async (document: PDFDocument): Promise<PDFDocument> =>
  openDocument({ file: new Blob([await saveDocument(document)]) });

/** Collects the text drawn anywhere in a file, also by objects that no page uses, with its field values. */
export const textIn = async (document: PDFDocument): Promise<string> => {
  const { decodePDFRawStream, PDFRawStream } = await import("@cantoo/pdf-lib");
  const parts: string[] = [];
  /** Reads strings wherever they are nested. */
  const visit = (object: PDFObject | undefined): void => {
    if (object instanceof PDFString || object instanceof PDFHexString)
      parts.push(object.decodeText());
    else if (object instanceof PDFDict) object.values().forEach(visit);
    else if (object instanceof PDFArray) object.asArray().forEach(visit);
    else if (
      object instanceof PDFRawStream &&
      object.dict.lookup(name("Subtype")) !== PDFName.of("Image")
    ) {
      const code = new TextDecoder("latin1").decode(
        decodePDFRawStream(object).decode(),
      );
      for (const [, hex] of code.matchAll(/<([\da-f]+)>\s*Tj/gi))
        parts.push(Buffer.from(hex, "hex").toString("latin1"));
    }
  };
  for (const [, object] of document.context.enumerateIndirectObjects())
    visit(object);
  return parts.join("\n");
};

/** Reads the text of each page in order, for files made by `makePdf`. */
export const pageTexts = async (document: PDFDocument): Promise<string[]> => {
  const { decodePDFRawStream, PDFRawStream } = await import("@cantoo/pdf-lib");
  return document.getPages().map((page) => {
    const contents = page.node.Contents();
    const streams =
      contents instanceof PDFArray
        ? contents.asArray().map((ref) => document.context.lookup(ref))
        : [contents];
    return streams
      .flatMap((stream) =>
        stream instanceof PDFRawStream
          ? [
              ...new TextDecoder("latin1")
                .decode(decodePDFRawStream(stream).decode())
                .matchAll(/<([\da-f]+)>\s*Tj/gi),
            ].map(([, hex]) => Buffer.from(hex, "hex").toString("latin1"))
          : [],
      )
      .join("");
  });
};

/** Lists the page index that each link on a page leads to. */
export const linkTargets = (document: PDFDocument, page: number): number[] =>
  (document.getPage(page).node.Annots()?.asArray() ?? []).flatMap((entry) => {
    const dict = document.context.lookup(entry);
    if (!(dict instanceof PDFDict)) return [];
    const place = dict.lookup(PDFName.of("Dest"));
    const target = place instanceof PDFArray && place.get(0);
    return target instanceof PDFRef
      ? [document.getPages().findIndex(({ ref }) => ref === target)]
      : [];
  });

/** Counts the objects of a kind, such as Page, that are inside a file. */
export const countType = (document: PDFDocument, type: string): number =>
  document.context
    .enumerateIndirectObjects()
    .filter(
      ([, object]) =>
        object instanceof PDFDict &&
        object.lookup(name("Type")) === PDFName.of(type),
    ).length;
