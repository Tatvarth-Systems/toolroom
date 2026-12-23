import {
  PDFBool,
  PDFDict,
  PDFRawStream,
  PDFRef,
  type PDFContext,
  type PDFDocument,
  type PDFObject,
} from "@cantoo/pdf-lib";

import { readColorSpace } from "./color-space";
import { reachable } from "./document";
import { findPictureUses, type PictureUse } from "./page-code";
import {
  hasColorKey,
  listPictures,
  packPicture,
  readPicture,
  writeJpeg,
  type NewPicture,
  type Picture,
} from "./pictures";
import type { Codec } from "./pixels";
import { filtersOf, readNumber, readStream } from "./stream-data";
import { name, readDict, type Structure } from "./structure";

/** How pictures are made smaller: the most dots per inch they keep, and the JPEG quality from 0 to 1. */
export type ShrinkSettings = { dpi: number; quality: number };

/** A new picture has to save at least this share, or the old one stays. */
const WORTH_IT = 0.92;

/** Pictures below this size in bytes aren't worth touching. */
const SMALLEST = 2048;

/** Pictures that are worked on at the same time. The browser reads and writes JPEGs beside the main work. */
const AT_ONCE = 4;

/** Runs a slow job for every item, a few at a time, and gives the results in the same order. */
export const mapSome = async <Item, Result>(
  items: readonly Item[],
  work: (item: Item, index: number) => Promise<Result>,
): Promise<Result[]> => {
  const results: Result[] = [];
  const queue = items.entries();
  /** Takes one item after the other until none is left. */
  const take = async () => {
    for (const [index, item] of queue) results[index] = await work(item, index);
  };
  await Promise.all(Array.from({ length: AT_ONCE }, take));
  return results;
};

/** Works out how many pixels a picture needs for the size it is shown at. */
export const wantedSize = (
  { width, height }: { width: number; height: number },
  use: PictureUse | undefined,
  dpi: number,
): [number, number] => {
  if (!use?.width || !use.height) return [width, height];
  const share = Math.max(
    ((use.width / 72) * dpi) / width,
    ((use.height / 72) * dpi) / height,
  );
  // A little above the limit isn't worth the blur of drawing it again.
  if (share > 0.8) return [width, height];
  return [width, height].map((side) =>
    Math.max(1, Math.round(side * share)),
  ) as [number, number];
};

/** Makes a smaller version of a picture, or gives undefined when it should stay as it is. */
export const shrinkPicture = async (
  context: PDFContext,
  { stream, ...picture }: Picture,
  use: PictureUse | undefined,
  { dpi, quality }: ShrinkSettings,
  codec: Codec,
): Promise<NewPicture | undefined> => {
  const { dict, contents } = stream;
  if (
    contents.length < SMALLEST ||
    dict.lookup(name("ImageMask")) === PDFBool.True ||
    hasColorKey(stream) ||
    dict.has(name("Matte")) ||
    dict.has(name("SMaskInData"))
  )
    return undefined;
  const isJpeg = filtersOf(dict).some(({ filter }) => filter.startsWith("DCT"));
  const bits = readNumber(dict, "BitsPerComponent", 8);
  if (!isJpeg) {
    // Black and white scans and drawings with few colors would only turn blurred and larger.
    if (bits < 8) return undefined;
    const { kind, base } = readColorSpace(
      context,
      dict.get(name("ColorSpace")),
    );
    const plain = kind === "indexed" ? base?.kind : kind;
    if (plain !== "gray" && plain !== "rgb") return undefined;
  }
  const [width, height] = wantedSize(picture, use, dpi);
  const read = await readPicture(context, stream, width, height, codec);
  if (!read) return undefined;
  const options: NewPicture[] = [];
  if (!picture.isMask)
    options.push({
      bytes: await writeJpeg(read.pixels, quality, codec),
      width,
      height,
      space: read.space,
      filter: "DCTDecode",
    });
  // Drawings often pack better without loss, and stay sharp that way.
  if (read.lossless && (picture.isMask || width * height < 4_000_000))
    options.push(packPicture(context, read.pixels, read.space));
  const [best] = options.sort((a, b) => a.bytes.length - b.bytes.length);
  return best && best.bytes.length < contents.length * WORTH_IT
    ? best
    : undefined;
};

/** Pictures of a file with the size each one is shown at. */
export const readShownPictures = ({ document, pages }: Structure) => {
  const uses = findPictureUses(document.context, pages);
  return listPictures(document.context).map((picture) => ({
    picture,
    use: uses.get(picture.ref),
  }));
};

/** Makes a short number out of bytes, to find streams that may be the same. */
const checksum = (bytes: Uint8Array): number => {
  let sum = 2166136261;
  const step = Math.max(1, Math.floor(bytes.length / 4096));
  for (let at = 0; at < bytes.length; at += step)
    sum = Math.imul(sum ^ bytes[at], 16777619);
  return sum >>> 0;
};

/** Finds streams that are stored more than once, such as a logo saved again on every page. */
const findTwins = (context: PDFContext): Map<PDFRef, PDFRef> => {
  const twins = new Map<PDFRef, PDFRef>();
  const known = new Map<string, [PDFRef, PDFRawStream][]>();
  for (const [ref, stream] of context.enumerateIndirectObjects()) {
    if (!(stream instanceof PDFRawStream)) continue;
    const { contents, dict } = stream;
    const key = `${contents.length} ${checksum(contents)} ${dict}`;
    const same = known.get(key) ?? [];
    const twin = same.find(([, other]) =>
      contents.every((byte, index) => byte === other.contents[index]),
    );
    if (twin) twins.set(ref, twin[0]);
    else known.set(key, [...same, [ref, stream]]);
  }
  return twins;
};

/** Points everything that used the second copy of a stream to the first one. */
const joinTwins = (context: PDFContext): void => {
  const twins = findTwins(context);
  if (!twins.size) return;
  /** Replaces references inside one object. */
  const visit = (object: PDFObject | undefined): void => {
    if (object instanceof PDFRawStream) return visit(object.dict);
    if (object instanceof PDFDict) {
      for (const [key, value] of object.entries()) {
        const twin = value instanceof PDFRef && twins.get(value);
        if (twin) object.set(key, twin);
        else visit(value);
      }
      return;
    }
    if (!object || !("asArray" in object)) return;
    const list = object as PDFObject & {
      asArray: () => PDFObject[];
      set: (index: number, value: PDFObject) => void;
    };
    list.asArray().forEach((value, index) => {
      const twin = value instanceof PDFRef && twins.get(value);
      if (twin) list.set(index, twin);
      else visit(value);
    });
  };
  for (const [, object] of context.enumerateIndirectObjects()) visit(object);
};

/** Filters that make data larger or pack it badly. */
const POOR_FILTERS = new Set([
  "ASCIIHexDecode",
  "ASCII85Decode",
  "LZWDecode",
  "RunLengthDecode",
]);

/** Packs streams that aren't packed, or badly so. */
const packStreams = (context: PDFContext): void => {
  for (const ref of reachable(context, [context.trailerInfo.Root])) {
    const stream = context.lookup(ref);
    if (!(stream instanceof PDFRawStream) || stream.contents.length < 100)
      continue;
    const filters = filtersOf(stream.dict);
    if (
      filters.length &&
      !filters.some(({ filter }) => POOR_FILTERS.has(filter))
    )
      continue;
    // Search programs look for this one by its plain text.
    if (stream.dict.lookup(name("Type")) === name("Metadata")) continue;
    try {
      const { bytes, format } = readStream(stream);
      if (format) continue;
      const packed = context.flateStream(bytes).contents;
      if (packed.length >= stream.contents.length) continue;
      const dict = stream.dict.clone(context);
      dict.delete(name("DecodeParms"));
      dict.delete(name("Length"));
      dict.set(name("Filter"), name("FlateDecode"));
      context.assign(ref, PDFRawStream.of(dict, packed));
    } catch {
      // Broken data stays as it is.
    }
  }
};

/** Makes a file smaller without changing how it looks: drops leftovers of other programs and packs the rest. */
export const tidy = (document: PDFDocument): void => {
  const { context, catalog } = document;
  for (const page of document.getPages()) page.node.delete(name("Thumb"));
  for (const [, object] of context.enumerateIndirectObjects()) {
    const dict = object instanceof PDFRawStream ? object.dict : object;
    if (!(dict instanceof PDFDict)) continue;
    // Design programs keep a second copy of the whole drawing here, for themselves.
    dict.delete(name("PieceInfo"));
    if (dict !== (catalog as PDFDict) && dict.has(name("Metadata")))
      dict.delete(name("Metadata"));
  }
  readDict(catalog, "Names")?.delete(name("AlternatePresentations"));
  joinTwins(context);
  packStreams(context);
};
