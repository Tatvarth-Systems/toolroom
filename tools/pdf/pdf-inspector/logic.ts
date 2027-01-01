import {
  PDFArray,
  PDFBool,
  PDFDict,
  PDFDocument,
  PDFNumber,
  PDFRawStream,
  type PDFObject,
} from "@cantoo/pdf-lib";

import {
  openDocument,
  reachable,
  type OutputFile,
  type Source,
} from "../_kit/document";
import { safeName } from "../_kit/file-name";
import { readPdfDate } from "../_kit/pdf-date";
import { listPictures } from "../_kit/pictures";
import { readNumber, readStream } from "../_kit/stream-data";
import {
  name,
  readArray,
  readDict,
  readName,
  readStructure,
  readText,
  type Bookmark,
  type Structure,
} from "../_kit/structure";
import { readArchiveClaim, readPacket, readXmpEntry } from "../_kit/xmp";
import { readProperties } from "../pdf-metadata-editor/logic";
import type { FontReport, Inspection, Lock, SignatureReport } from "./report";

/** Reads the version from the first bytes, or a newer one that the file names later. */
const readVersion = async (
  file: Blob,
  { catalog }: PDFDocument,
): Promise<string> => {
  const head = new TextDecoder("latin1").decode(
    await file.slice(0, 1024).arrayBuffer(),
  );
  const first = /%PDF-(\d\.\d)/.exec(head)?.[1] ?? "";
  const later = readName(catalog, "Version") ?? "";
  return later > first ? later : first;
};

/** Whether the file is arranged so that its first page shows before the rest has been loaded. */
const isLinear = async (file: Blob): Promise<boolean> =>
  /\/Linearized\s/.test(
    new TextDecoder("latin1").decode(await file.slice(0, 2048).arrayBuffer()),
  );

/** Finds the settings of the encryption. They stay among the objects, but nothing leads to them once a file is open. */
const findEncryption = async (
  file: Blob,
  { context }: PDFDocument,
): Promise<PDFDict | undefined> => {
  if (!context.isDecrypted) return undefined;
  for (const [, object] of context.enumerateIndirectObjects())
    if (
      object instanceof PDFDict &&
      readName(object, "Filter") === "Standard" &&
      object.has(name("P")) &&
      object.has(name("V"))
    )
      return object;
  // A few programs write them right into the trailer.
  const raw = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()), {
    ignoreEncryption: true,
    updateMetadata: false,
  });
  const dict = raw.context.lookup(raw.context.trailerInfo.Encrypt);
  return dict instanceof PDFDict ? dict : undefined;
};

/** Reads how a file is encrypted and what its author allows. */
const readLock = (dict: PDFDict | undefined): Lock | undefined => {
  if (!dict) return undefined;
  const version = readNumber(dict, "V", 0);
  const filter = readDict(readDict(dict, "CF"), "StdCF");
  const method = filter ? readName(filter, "CFM") : undefined;
  // Files of version 4 may leave the length out; it is always 128 there.
  const bits = version === 4 ? 128 : readNumber(dict, "Length", 40);
  const rights = readNumber(dict, "P", -1);
  const isFine = readNumber(dict, "R", 2) >= 3;
  /** Reads one permission. */
  const has = (bit: number) => Boolean(rights & (1 << (bit - 1)));
  return {
    method:
      method === "AESV3" || version >= 5
        ? "AES, 256 bits"
        : method === "AESV2"
          ? "AES, 128 bits"
          : `RC4, ${version === 1 ? 40 : bits} bits`,
    isWeak: version < 5 && method !== "AESV2",
    printing: !has(3) ? "none" : isFine && !has(12) ? "low" : "high",
    copying: has(5),
    changing: has(4),
    commenting: has(6),
    // The right to comment includes filling in fields (ISO 32000-1, table 22).
    filling: has(6) || (isFine && has(9)),
    assembling: isFine ? has(11) : has(4),
  };
};

const FONT_KINDS: Record<string, string> = {
  Type1: "Type 1",
  MMType1: "Type 1",
  TrueType: "TrueType",
  Type3: "Type 3",
  CIDFontType0: "OpenType",
  CIDFontType2: "TrueType",
};

/** Lists the fonts with the pages they are on and whether their letters are in the file. */
const readFonts = ({ document, pages }: Structure): FontReport[] => {
  const { context } = document;
  const fonts = new Map<string, FontReport & { on: Set<number> }>();
  pages.forEach(({ page, annotations }, index) => {
    const found = reachable(context, [
      page.node.get(name("Resources")),
      ...annotations.map(({ dict }) => dict.get(name("AP"))),
    ]);
    for (const ref of found) {
      const dict = context.lookup(ref);
      if (!(dict instanceof PDFDict) || readName(dict, "Type") !== "Font")
        continue;
      const kind = readName(dict, "Subtype") ?? "";
      if (kind.startsWith("CIDFont")) continue;
      const inner = readArray(dict, "DescendantFonts")?.lookup(0);
      const own = inner instanceof PDFDict ? inner : dict;
      const full = readName(dict, "BaseFont") ?? "";
      const descriptor = readDict(own, "FontDescriptor");
      const isInside =
        kind === "Type3" ||
        ["FontFile", "FontFile2", "FontFile3"].some((key) =>
          descriptor?.has(name(key)),
        );
      const report = {
        name: full.replace(/^[A-Z]{6}\+/, "") || "Without a name",
        kind: FONT_KINDS[readName(own, "Subtype") ?? kind] ?? kind,
        state: !isInside
          ? ("missing" as const)
          : /^[A-Z]{6}\+/.test(full)
            ? ("part" as const)
            : ("full" as const),
      };
      const key = JSON.stringify(report);
      const known = fonts.get(key) ?? { ...report, pages: [], on: new Set() };
      known.on.add(index);
      fonts.set(key, known);
    }
  });
  return [...fonts.values()]
    .map(({ on, ...font }) => ({ ...font, pages: [...on] }))
    .sort((a, b) => a.name.localeCompare(b.name));
};

/** Finds the descriptions of attached files, both of the whole file and pinned to pages. */
const findAttachments = ({ document, pages }: Structure): PDFDict[] => {
  const { context, catalog } = document;
  const found = new Set<PDFDict>();
  const seen = new Set<PDFDict>();
  const queue = [readDict(readDict(catalog, "Names"), "EmbeddedFiles")];
  while (queue.length) {
    const node = queue.pop();
    if (!node || seen.has(node)) continue;
    seen.add(node);
    readArray(node, "Names")
      ?.asArray()
      .forEach((entry, index) => {
        const target = context.lookup(entry);
        if (index % 2 && target instanceof PDFDict) found.add(target);
      });
    for (const kid of readArray(node, "Kids")?.asArray() ?? []) {
      const next = context.lookup(kid);
      if (next instanceof PDFDict) queue.push(next);
    }
  }
  for (const { annotations } of pages)
    for (const { dict, kind } of annotations) {
      const target = kind === "FileAttachment" && readDict(dict, "FS");
      if (target) found.add(target);
    }
  return [...found];
};

/** Reads the name and the content of an attached file. */
const readAttachment = (dict: PDFDict) => {
  const holder = readDict(dict, "EF");
  const stream = holder?.lookup(name("UF")) ?? holder?.lookup(name("F"));
  return {
    name:
      readText(dict.lookup(name("UF"))) ??
      readText(dict.lookup(name("F"))) ??
      "file",
    stream: stream instanceof PDFRawStream ? stream : undefined,
  };
};

/** Takes the attached files out of a PDF. */
export const extractAttachments = async ({
  source,
}: {
  source: Source;
}): Promise<OutputFile[]> => {
  const structure = readStructure(await openDocument(source));
  const taken = new Map<string, number>();
  return findAttachments(structure).flatMap((dict) => {
    const { name: original, stream } = readAttachment(dict);
    if (!stream) return [];
    const clean = safeName(original) || "file";
    const count = (taken.get(clean.toLowerCase()) ?? 0) + 1;
    taken.set(clean.toLowerCase(), count);
    const [, base, ending] = /^(.*?)(\.[^.]*)?$/.exec(clean)!;
    return {
      name: count > 1 ? `${base} (${count})${ending ?? ""}` : clean,
      data: new Uint8Array(readStream(stream).bytes),
    };
  });
};

/** Lists digital signatures with what they say. Whether that is true isn't checked. */
const readSignatures = ({ document }: Structure): SignatureReport[] =>
  document.context.enumerateIndirectObjects().flatMap(([, object]) => {
    if (!(object instanceof PDFDict) || readName(object, "FT") !== "Sig")
      return [];
    const value = readDict(object, "V");
    return value
      ? [
          {
            signer: readText(value.lookup(name("Name")))?.trim() ?? "",
            date: readPdfDate(readText(value.lookup(name("M"))) ?? "") ?? "",
            reason: readText(value.lookup(name("Reason")))?.trim() ?? "",
          },
        ]
      : [];
  });

/** Counts bookmarks on all levels. */
const countBookmarks = (bookmarks: readonly Bookmark[]): number =>
  bookmarks.reduce(
    (sum, { children }) => sum + 1 + countBookmarks(children),
    0,
  );

/** Goes through all actions of a file: small programs, links to other sites and things that start by themselves. */
const readActions = ({ document }: Structure) => {
  const { context } = document;
  const links = new Map<string, number>();
  const counts = { scripts: 0, launches: 0, submits: 0 };
  const seen = new Set<PDFObject>();
  /** Looks at one object and everything written directly inside it. */
  const visit = (object: PDFObject | undefined): void => {
    if (!object || seen.has(object)) return;
    seen.add(object);
    if (object instanceof PDFRawStream) return visit(object.dict);
    if (object instanceof PDFArray) return object.asArray().forEach(visit);
    if (!(object instanceof PDFDict)) return;
    const kind = readName(object, "S");
    if (kind === "JavaScript" && object.has(name("JS"))) counts.scripts += 1;
    if (kind === "Launch") counts.launches += 1;
    if (kind === "SubmitForm") counts.submits += 1;
    const address =
      kind === "URI" ? readText(object.lookup(name("URI"))) : undefined;
    if (address) links.set(address, (links.get(address) ?? 0) + 1);
    object.values().forEach(visit);
  };
  for (const [, object] of context.enumerateIndirectObjects()) visit(object);
  return {
    ...counts,
    links: [...links]
      .map(([address, count]) => ({ address, count }))
      .sort((a, b) => b.count - a.count),
  };
};

/** Looks into a PDF and reports what it is made of. */
export const inspectPdf = async ({
  source,
}: {
  source: Source;
}): Promise<Inspection> => {
  const document = await openDocument(source);
  const { context, catalog } = document;
  const lock = readLock(await findEncryption(source.file, document));
  // Only what the pages and settings lead to counts. Old versions of parts can still be in the file.
  const used = reachable(context, [context.trailerInfo.Root]);
  for (const [ref] of context.enumerateIndirectObjects())
    if (!used.has(ref) && ref !== context.trailerInfo.Info) context.delete(ref);
  const structure = readStructure(document);
  const packet = readPacket(document);
  const all = structure.pages.flatMap(({ annotations }) => annotations);
  const form = readDict(catalog, "AcroForm");
  const layers = readArray(readDict(catalog, "OCProperties"), "OCGs");
  return {
    version: await readVersion(source.file, document),
    isLinear: await isLinear(source.file),
    properties: readProperties(document),
    language: readText(catalog.lookup(name("Lang"))) ?? "",
    archive: readArchiveClaim(packet),
    isAccessible: Boolean(readXmpEntry(packet, "pdfuaid:part")),
    isTagged:
      readDict(catalog, "MarkInfo")?.lookup(name("Marked")) === PDFBool.True,
    lock,
    fonts: readFonts(structure),
    pictures: listPictures(context).filter(({ isMask }) => !isMask).length,
    attachments: findAttachments(structure).map((dict) => {
      const { name: file, stream } = readAttachment(dict);
      const size =
        stream && readDict(stream.dict, "Params")?.lookup(name("Size"));
      return {
        name: file,
        size: size instanceof PDFNumber ? size.asNumber() : undefined,
      };
    }),
    signatures: readSignatures(structure),
    fields: all.filter(({ kind }) => kind === "Widget").length,
    isXfa: Boolean(form?.has(name("XFA"))),
    comments: all.filter(
      ({ kind }) =>
        !["Widget", "Link", "Popup", "FileAttachment"].includes(kind ?? "Link"),
    ).length,
    films: all.filter(({ kind }) =>
      ["Movie", "Sound", "Screen", "RichMedia", "3D"].includes(kind ?? ""),
    ).length,
    bookmarks: countBookmarks(structure.bookmarks),
    layers: layers?.size() ?? 0,
    startsAction:
      readDict(catalog, "OpenAction") instanceof PDFDict &&
      readName(readDict(catalog, "OpenAction")!, "S") !== "GoTo",
    ...readActions(structure),
  };
};
