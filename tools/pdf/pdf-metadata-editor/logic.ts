import {
  PDFDict,
  PDFHexString,
  PDFName,
  PDFRawStream,
  type PDFDocument,
  type PDFObject,
} from "@cantoo/pdf-lib";

import { keepPages } from "../_kit/assemble";
import {
  openDocument,
  saveDocument,
  type OutputFile,
  type Source,
} from "../_kit/document";
import { stripJpeg } from "../_kit/jpeg";
import { readPdfDate, writePdfDate } from "../_kit/pdf-date";
import { filtersOf } from "../_kit/stream-data";
import {
  name,
  readDict,
  readName,
  readStructure,
  readText,
  type Structure,
} from "../_kit/structure";
import {
  NO_PROPERTIES,
  readArchiveClaim,
  readPacket,
  readXmp,
  writePacket,
  writeXmp,
  type Properties,
} from "../_kit/xmp";

/** Names of the entries in the first set of properties. */
const KEYS: Record<keyof Properties, string> = {
  title: "Title",
  author: "Author",
  subject: "Subject",
  keywords: "Keywords",
  creator: "Creator",
  producer: "Producer",
  created: "CreationDate",
  modified: "ModDate",
};

/** Traces of people and programs that no list of properties shows. */
export type Traces = {
  /** Names of people who wrote comments. */
  people: string[];
  /** Photos that still carry camera data. */
  photos: number;
  /** Notes that programs keep for themselves, and properties of single parts. */
  notes: number;
  /** Small pictures of the pages, which can show an older state. */
  thumbnails: number;
};

export type MetaReport = {
  properties: Properties;
  /** Entries that programs added, such as the name of a company. */
  extras: { name: string; value: string }[];
  traces: Traces;
  /** The archive standard that the file claims to follow. */
  archive: string;
  /** Whether readers show the title instead of the file name. */
  showsTitle: boolean;
};

export type MetaInput = {
  source: Source;
  properties: Properties;
  /** Leaves out the entries that programs added. */
  dropExtras: boolean;
  dropTraces: boolean;
  showsTitle: boolean;
  name: string;
};

/** Reads an entry as text, also when a program wrote it as a name or a number. */
const readEntry = (value: PDFObject | undefined): string =>
  readText(value)
    ?.replace(/\u0000/g, "")
    .trim() ??
  (value instanceof PDFName ? value.decodeText() : (value?.toString() ?? ""));

/** Finds the first set of properties. */
const readInfo = ({ context }: PDFDocument): PDFDict | undefined => {
  const info = context.lookup(context.trailerInfo.Info);
  return info instanceof PDFDict ? info : undefined;
};

/** Reads both sets of properties. Where they differ, the older one counts, because that is what most programs show. */
export const readProperties = (document: PDFDocument): Properties => {
  const info = readInfo(document);
  const packet = readXmp(readPacket(document));
  return Object.fromEntries(
    Object.entries(KEYS).map(([key, entry]) => {
      const text = readEntry(info?.lookup(name(entry)));
      const isDate = key === "created" || key === "modified";
      const own = isDate ? (readPdfDate(text) ?? "") : text;
      return [key, own || packet[key as keyof Properties]];
    }),
  ) as Properties;
};

/** Lists the entries that programs added to the first set. */
const readExtras = (document: PDFDocument): MetaReport["extras"] => {
  const known = new Set([...Object.values(KEYS), "Trapped"]);
  return (readInfo(document)?.entries() ?? []).flatMap(([key, value]) => {
    const entry = key.decodeText();
    return known.has(entry)
      ? []
      : [
          {
            name: entry,
            value: readEntry(document.context.lookup(value)).slice(0, 300),
          },
        ];
  });
};

/** Whether a JPEG carries camera data, a description or a comment. */
const hasPhotoData = ({ dict, contents }: PDFRawStream): boolean => {
  if (readName(dict, "Subtype") !== "Image") return false;
  const filters = filtersOf(dict);
  if (filters.length !== 1 || filters[0].filter !== "DCTDecode") return false;
  let at = 2;
  while (at + 4 < contents.length && contents[at] === 0xff) {
    const marker = contents[at + 1];
    if (marker === 0xda) return false;
    // Blocks 1 and 13 hold camera data and captions, and the last kind is a comment.
    if (marker === 0xe1 || marker === 0xed || marker === 0xfe) return true;
    at += 2 + contents[at + 2] * 256 + contents[at + 3];
  }
  return false;
};

/** Entries that hold notes of programs or properties of a single part. */
const NOTES = ["PieceInfo", "LastModified", "Metadata"];

/** Goes through everything that says more than it should, and takes it out if wanted. */
const visitTraces = (
  { document, pages }: Structure,
  isRemoving: boolean,
): Traces => {
  const { context, catalog } = document;
  const people = new Set<string>();
  const traces = { photos: 0, notes: 0, thumbnails: 0 };
  for (const [ref, object] of context.enumerateIndirectObjects()) {
    const dict = object instanceof PDFRawStream ? object.dict : object;
    if (!(dict instanceof PDFDict)) continue;
    for (const key of NOTES) {
      // The properties of the file as a whole are shown and changed by themselves.
      if (!dict.has(name(key)) || (dict === catalog && key === "Metadata"))
        continue;
      if (key !== "LastModified") traces.notes += 1;
      if (isRemoving) dict.delete(name(key));
    }
    if (dict.has(name("Thumb"))) {
      traces.thumbnails += 1;
      if (isRemoving) dict.delete(name("Thumb"));
    }
    if (object instanceof PDFRawStream && hasPhotoData(object)) {
      traces.photos += 1;
      if (!isRemoving) continue;
      const lighter = dict.clone(context);
      lighter.delete(name("Length"));
      context.assign(ref, PDFRawStream.of(lighter, stripJpeg(object.contents)));
    }
  }
  for (const { annotations } of pages)
    for (const { dict, kind } of annotations) {
      // In a form field, this entry is the name of the field.
      if (kind === "Widget" || kind === "Link") continue;
      const person = readText(dict.lookup(name("T")))?.trim();
      if (person) people.add(person);
      if (isRemoving)
        for (const key of ["T", "M", "CreationDate"]) dict.delete(name(key));
    }
  if (isRemoving) delete context.trailerInfo.ID;
  return { people: [...people].sort(), ...traces };
};

/** Reads everything a file says about itself, its author and its programs. */
export const readMeta = async ({
  source,
}: {
  source: Source;
}): Promise<MetaReport> => {
  const structure = readStructure(await openDocument(source));
  const { document } = structure;
  return {
    properties: readProperties(document),
    extras: readExtras(document),
    traces: visitTraces(structure, false),
    archive: readArchiveClaim(readPacket(document)),
    showsTitle:
      readDict(document.catalog, "ViewerPreferences")
        ?.lookup(name("DisplayDocTitle"))
        ?.toString() === "true",
  };
};

/** Writes the properties of a file into both places where programs look for them. */
export const writeMeta = async ({
  source,
  properties,
  dropExtras,
  dropTraces,
  showsTitle,
  name: fileName,
}: MetaInput): Promise<OutputFile[]> => {
  const structure = readStructure(await openDocument(source));
  const document = keepPages(structure);
  const { context, catalog } = document;
  const packet = readPacket(document);

  const info = dropExtras
    ? (context.obj({}) as PDFDict)
    : (readInfo(document)?.clone(context) ?? (context.obj({}) as PDFDict));
  for (const [key, entry] of Object.entries(KEYS)) {
    const value = properties[key as keyof Properties].trim();
    const isDate = key === "created" || key === "modified";
    if (value)
      info.set(
        name(entry),
        PDFHexString.fromText(isDate ? writePdfDate(value) : value),
      );
    else info.delete(name(entry));
  }
  if (info.keys().length) context.trailerInfo.Info = context.register(info);
  else delete context.trailerInfo.Info;

  const isEmpty = Object.values(properties).every((value) => !value.trim());
  // An archive file has to say which standard it follows, even when nothing else is known about it.
  if (isEmpty && (dropTraces || !readArchiveClaim(packet)))
    catalog.delete(name("Metadata"));
  else
    writePacket(
      document,
      writeXmp({ ...NO_PROPERTIES, ...properties }, packet),
    );

  if (dropTraces) visitTraces(structure, true);

  const settings =
    readDict(catalog, "ViewerPreferences") ?? (context.obj({}) as PDFDict);
  if (showsTitle && properties.title.trim())
    settings.set(name("DisplayDocTitle"), context.obj(true));
  else settings.delete(name("DisplayDocTitle"));
  if (settings.keys().length) catalog.set(name("ViewerPreferences"), settings);
  else catalog.delete(name("ViewerPreferences"));

  return [{ name: fileName, data: await saveDocument(document) }];
};
