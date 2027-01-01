import {
  PDFArray,
  PDFDict,
  PDFHexString,
  PDFRawStream,
  PDFStream,
  PDFString,
  type PDFContext,
  type PDFObject,
} from "@cantoo/pdf-lib";

import { assemble, type Pick } from "../_kit/assemble";
import {
  openDocument,
  saveDocument,
  type OutputFile,
  type Source,
} from "../_kit/document";
import { registerJpeg, type PicturePage } from "../_kit/picture-pages";
import { name, readStructure } from "../_kit/structure";
import { dropPinnedFiles } from "../_kit/trim-resources";
import { plain } from "./find";

export type RedactInput = {
  source: Source;
  /** The pages that take the place of old ones, with everything on them burnt in. */
  pages: readonly (PicturePage & { page: number })[];
  /** Texts that were covered, to look for them in the rest of the file. */
  covered: readonly string[];
  keepBookmarks: boolean;
  name: string;
};

/** Collects the texts of a file that no page shows as print: values of fields, comments, bookmarks and addresses. */
const readHiddenTexts = (context: PDFContext): string[] => {
  const texts: string[] = [];
  /** Looks at one object and everything written directly inside it. */
  const visit = (object: PDFObject): void => {
    if (object instanceof PDFString || object instanceof PDFHexString)
      texts.push(object.decodeText());
    else if (object instanceof PDFArray) object.asArray().forEach(visit);
    else if (object instanceof PDFDict) object.values().forEach(visit);
    else if (object instanceof PDFRawStream) visit(object.dict);
  };
  for (const [, object] of context.enumerateIndirectObjects()) visit(object);
  return texts;
};

/** Notes of programs that can hold an older state of a page. */
const NOTES = ["Metadata", "PieceInfo", "Thumb", "AF"];

/** Builds a new file in which some pages are pictures. Nothing of the old pages comes along, and nothing that describes the file. */
export const redactPdf = async ({
  source,
  pages,
  covered,
  keepBookmarks,
  name: fileName,
}: RedactInput): Promise<{ file: OutputFile; hidden: string[] }> => {
  const structure = readStructure(await openDocument(source));
  const pictures = new Map(pages.map((page) => [page.page, page]));
  const document = await assemble(
    [structure],
    structure.pages.map((_, page): Pick => {
      const picture = pictures.get(page);
      return picture
        ? { blank: true, width: picture.width, height: picture.height }
        : { source: 0, page };
    }),
    { withoutBookmarks: !keepBookmarks, strict: true },
  );
  const { context } = document;
  document.getPages().forEach(({ node }, index) => {
    dropPinnedFiles(context, node);
    const picture = pictures.get(index);
    if (!picture) return;
    const { jpeg, width, height } = picture;
    node.set(
      name("Resources"),
      context.obj({ XObject: { P: registerJpeg(context, jpeg) } }),
    );
    node.set(
      name("Contents"),
      context.register(
        context.flateStream(`q ${width} 0 0 ${height} 0 0 cm /P Do Q`),
      ),
    );
  });
  // Pictures and forms on the other pages can carry notes too.
  for (const [, object] of context.enumerateIndirectObjects()) {
    const dict = object instanceof PDFStream ? object.dict : object;
    if (dict instanceof PDFDict)
      for (const key of NOTES) dict.delete(name(key));
  }
  delete context.trailerInfo.Info;
  const file = { name: fileName, data: await saveDocument(document) };
  // Saving throws away what nothing uses, so what is left now is in the file.
  const texts = readHiddenTexts(context).map(plain).filter(Boolean);
  return {
    file,
    hidden: covered.filter(
      (text) => text.length > 3 && texts.some((other) => other.includes(text)),
    ),
  };
};
