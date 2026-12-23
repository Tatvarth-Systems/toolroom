import {
  PDFArray,
  PDFDict,
  PDFRawStream,
  PDFRef,
  type PDFContext,
  type PDFObject,
} from "@cantoo/pdf-lib";

import { openDocument, reachable, type Source } from "../_kit/document";
import { readShownPictures } from "../_kit/shrink";
import { filtersOf } from "../_kit/stream-data";
import { name, readName, readStructure } from "../_kit/structure";
import type { PartKind, ShownPicture, SizeReport } from "./report";

/** Entries of a page that lead away from it, to other pages or to the whole file. */
const LEAVING = new Set(["Parent", "P", "Dest", "A", "B", "StructParents"]);

/** Names people know for the formats of pictures. */
const FORMATS: Record<string, string> = {
  DCTDecode: "JPEG",
  JPXDecode: "JPEG 2000",
  CCITTFaxDecode: "Fax",
  JBIG2Decode: "JBIG2",
};

/** Takes the six letters off that mark a font as reduced to the letters in use. */
const fontName = (text: string): string => text.replace(/^[A-Z]{6}\+/, "");

/** Finds the objects that belong to one page, without wandering off to others. */
const objectsOfPage = (context: PDFContext, page: PDFDict): Set<PDFRef> => {
  const found = new Set<PDFRef>();
  const queue: PDFObject[] = [page];
  while (queue.length) {
    let object: PDFObject | undefined = queue.pop()!;
    if (object instanceof PDFRef) {
      if (found.has(object)) continue;
      found.add(object);
      object = context.lookup(object);
    }
    if (object instanceof PDFRawStream) object = object.dict;
    if (object instanceof PDFDict)
      for (const [key, value] of object.entries()) {
        if (!LEAVING.has(key.decodeText())) queue.push(value);
      }
    else if (object instanceof PDFArray) queue.push(...object.asArray());
  }
  return found;
};

/** Bytes that a file spends on finding one object: its number, its line in the index and some words around it. */
const PER_OBJECT = 80;

/** Gives the most bytes that everything besides stream data can take when it isn't packed at all. */
const largestFrame = (context: PDFContext): number =>
  context
    .enumerateIndirectObjects()
    .reduce(
      (sum, [, object]) =>
        sum +
        PER_OBJECT +
        (object instanceof PDFRawStream ? object.dict : object).sizeInBytes(),
      1000,
    );

/** Measures what takes up the space in a PDF: pictures, fonts, page content and the rest. */
export const analyzePdf = async ({
  source,
}: {
  source: Source;
}): Promise<SizeReport> => {
  const document = await openDocument(source);
  const { context } = document;
  const used = reachable(context, [context.trailerInfo.Root]);
  const fontFiles = new Map<PDFRef, string>();
  const fontParts = new Set<PDFRef>();
  const profiles = new Set<PDFRef>();
  const privateParts = new Set<PDFRef>();
  for (const [, object] of context.enumerateIndirectObjects()) {
    const dict = object instanceof PDFRawStream ? object.dict : object;
    if (object instanceof PDFArray && object.size() === 2) {
      const profile = object.get(1);
      if (object.get(0) === name("ICCBased") && profile instanceof PDFRef)
        profiles.add(profile);
    }
    if (!(dict instanceof PDFDict)) continue;
    for (const [key, value] of dict.entries()) {
      const entry = key.decodeText();
      if (entry === "PieceInfo")
        for (const ref of reachable(context, [value])) privateParts.add(ref);
      if (!(value instanceof PDFRef)) continue;
      if (/^FontFile[23]?$/.test(entry))
        fontFiles.set(value, fontName(readName(dict, "FontName") ?? "Unnamed"));
      if (["ToUnicode", "CIDToGIDMap", "CIDSet"].includes(entry))
        fontParts.add(value);
    }
  }

  /** Says what kind of data a stream holds. */
  const kindOf = (ref: PDFRef, { dict }: PDFRawStream): PartKind => {
    if (!used.has(ref)) return "leftovers";
    const type = readName(dict, "Type");
    const subtype = readName(dict, "Subtype");
    if (subtype === "Image") return "pictures";
    if (fontFiles.has(ref) || fontParts.has(ref) || type === "CMap")
      return "fonts";
    if (type === "EmbeddedFile") return "attachments";
    if (type === "Metadata" || privateParts.has(ref)) return "programs";
    if (profiles.has(ref)) return "profiles";
    return "content";
  };

  const parts = new Map<PartKind, { bytes: number; count: number }>();
  /** Adds some bytes to one kind. */
  const add = (kind: PartKind, bytes: number) => {
    const part = parts.get(kind) ?? { bytes: 0, count: 0 };
    parts.set(kind, { bytes: part.bytes + bytes, count: part.count + 1 });
  };
  const sizes = new Map<PDFRef, number>();
  for (const [ref, object] of context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFRawStream)) continue;
    // Containers of the file format itself were unpacked when it was opened.
    if (["XRef", "ObjStm"].includes(readName(object.dict, "Type") ?? ""))
      continue;
    sizes.set(ref, object.contents.length);
    add(kindOf(ref, object), object.contents.length);
  }
  const total = source.file.size;
  const known = [...parts.values()].reduce((sum, { bytes }) => sum + bytes, 0);
  const rest = Math.max(0, total - known);
  // Whatever is larger than the frame could be at most belongs to versions that were replaced later.
  const frame = Math.min(rest, largestFrame(context));
  add("structure", frame);
  if (rest > frame) add("leftovers", rest - frame);

  const structure = readStructure(document);
  const pictures = readShownPictures(structure)
    .filter(({ picture }) => !picture.isMask)
    .map(({ picture: { ref, stream, width, height }, use }): ShownPicture => {
      const mask = stream.dict.get(name("SMask"));
      const filter = filtersOf(stream.dict).at(-1)?.filter ?? "";
      return {
        width,
        height,
        bytes:
          stream.contents.length +
          (mask instanceof PDFRef ? (sizes.get(mask) ?? 0) : 0),
        format: FORMATS[filter] ?? "Lossless",
        dpi:
          use?.width && use.height
            ? Math.round(Math.min(width / use.width, height / use.height) * 72)
            : undefined,
        pages: [...(use?.pages ?? [])],
        id: ref.objectNumber,
      };
    })
    .sort((a, b) => b.bytes - a.bytes);

  // A font or picture on several pages counts for each of them by an equal share.
  const owned = structure.pages.map(({ page }) =>
    objectsOfPage(context, page.node),
  );
  const users = new Map<PDFRef, number>();
  for (const refs of owned)
    for (const ref of refs) users.set(ref, (users.get(ref) ?? 0) + 1);
  return {
    total,
    parts: [...parts]
      .map(([kind, part]) => ({ kind, ...part }))
      .filter(({ bytes }) => bytes > 0)
      .sort((a, b) => b.bytes - a.bytes),
    pictures,
    fonts: [...fontFiles]
      .filter(([ref]) => used.has(ref))
      .map(([ref, font]) => ({ name: font, bytes: sizes.get(ref) ?? 0 }))
      .sort((a, b) => b.bytes - a.bytes),
    pages: owned.map((refs) =>
      Math.round(
        [...refs].reduce(
          (sum, ref) => sum + (sizes.get(ref) ?? 0) / users.get(ref)!,
          0,
        ),
      ),
    ),
  };
};
