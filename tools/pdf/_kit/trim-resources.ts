import {
  PDFArray,
  PDFDict,
  PDFRawStream,
  type PDFContext,
  type PDFObject,
} from "@cantoo/pdf-lib";

import { readCode } from "./content-code";
import { readPageCode } from "./page-code";
import { readStream } from "./stream-data";
import { name, readDict, readName, type PageNode } from "./structure";

/** Names that a stretch of code uses: those it draws with Do, and all others. */
type Used = { drawn: Set<string>; other: Set<string> };

/** Notes the names in one stretch of code. */
const readUsed = (bytes: Uint8Array, used: Used): void =>
  readCode(bytes, ({ operator, operands }) => {
    for (const { name: word } of operands)
      if (word !== undefined)
        (operator === "Do" ? used.drawn : used.other).add(word);
  });

/** Lists the streams in a dictionary of appearances, which may hold one for each state. */
const streamsIn = (object: PDFObject | undefined): PDFRawStream[] => {
  if (object instanceof PDFRawStream) return [object];
  return object instanceof PDFDict
    ? object.keys().flatMap((key) => streamsIn(object.lookup(key)))
    : [];
};

/**
 * Takes pictures, forms, patterns and fonts out of the lists of pages that don't use them. Many programs
 * give all pages one common list, and a page copied with it would bring along what other pages show.
 * Returns the places of pages whose code can't be read, which keep their lists.
 */
export const trimResources = (
  context: PDFContext,
  pages: readonly PageNode[],
): Set<PageNode> => {
  const done = new Set<PDFDict>();

  /** Makes a list with only the entries that are used, and looks into those that hold code of their own. */
  const trim = (resources: PDFDict, used: Used): PDFDict => {
    const result = PDFDict.withContext(context);
    for (const [kind, value] of resources.entries()) {
      const list = context.lookup(value);
      const word = kind.decodeText();
      if (!(list instanceof PDFDict)) {
        result.set(kind, value);
        continue;
      }
      const names = word === "XObject" ? used.drawn : used.other;
      const kept = PDFDict.withContext(context);
      for (const [key, entry] of list.entries()) {
        const own = key.decodeText();
        // Default color spaces work without being named.
        if (!names.has(own) && !own.startsWith("Default")) continue;
        kept.set(key, entry);
        visit(context.lookup(entry), word);
      }
      result.set(kind, kept);
    }
    return result;
  };

  /** Adds the names used by forms that have no list of their own and share that of the page. */
  const addShared = (resources: PDFDict | undefined, used: Used): void => {
    const seen = new Set<string>();
    for (;;) {
      const next = [...used.drawn].find((word) => !seen.has(word));
      if (next === undefined) return;
      seen.add(next);
      const form = readDictOf(resources, next);
      if (form && !form.dict.has(name("Resources")))
        readUsed(readStream(form).bytes, used);
    }
  };

  /** Finds a form in a list of drawings. */
  const readDictOf = (
    resources: PDFDict | undefined,
    word: string,
  ): PDFRawStream | undefined => {
    const found = readDict(resources, "XObject")?.lookup(name(word));
    return found instanceof PDFRawStream &&
      readName(found.dict, "Subtype") === "Form"
      ? found
      : undefined;
  };

  /** Trims the list of a form or pattern. */
  const visitStream = (stream: PDFRawStream): void => {
    const resources = readDict(stream.dict, "Resources");
    if (!resources || done.has(stream.dict)) return;
    done.add(stream.dict);
    const used: Used = { drawn: new Set(), other: new Set() };
    readUsed(readStream(stream).bytes, used);
    addShared(resources, used);
    stream.dict.set(name("Resources"), trim(resources, used));
  };

  /** Looks into an entry that can hold code. */
  const visit = (object: PDFObject | undefined, kind: string): void => {
    if (kind === "XObject" || kind === "Pattern") {
      if (
        object instanceof PDFRawStream &&
        readName(object.dict, "Subtype") !== "Image"
      )
        visitStream(object);
    } else if (object instanceof PDFDict && kind === "ExtGState") {
      const mask = readDict(object, "SMask")?.lookup(name("G"));
      if (mask instanceof PDFRawStream) visitStream(mask);
    } else if (object instanceof PDFDict && kind === "Font") {
      // The letters of a Type 3 font are drawings.
      const resources = readDict(object, "Resources");
      const letters = readDict(object, "CharProcs");
      if (!resources || !letters || done.has(object)) return;
      done.add(object);
      const used: Used = { drawn: new Set(), other: new Set() };
      for (const letter of streamsIn(letters))
        readUsed(readStream(letter).bytes, used);
      addShared(resources, used);
      object.set(name("Resources"), trim(resources, used));
    }
  };

  const unread = new Set<PageNode>();
  for (const node of pages) {
    const { page, annotations } = node;
    try {
      const resources = page.node.Resources();
      if (resources && !done.has(page.node)) {
        done.add(page.node);
        const used: Used = { drawn: new Set(), other: new Set() };
        readUsed(readPageCode(node), used);
        addShared(resources, used);
        page.node.set(name("Resources"), trim(resources, used));
      }
      for (const { dict } of annotations)
        for (const stream of streamsIn(readDict(dict, "AP")))
          visitStream(stream);
    } catch {
      unread.add(node);
    }
  }
  return unread;
};

/** Takes files pinned to a page, and media that comes as a file, off the list of its comments. */
export const dropPinnedFiles = (context: PDFContext, page: PDFDict): void => {
  const annotations = page.lookup(name("Annots"));
  if (!(annotations instanceof PDFArray)) return;
  const kept = PDFArray.withContext(context);
  for (const entry of annotations.asArray()) {
    const dict = context.lookup(entry);
    const kind = dict instanceof PDFDict ? readName(dict, "Subtype") : "";
    if (!/^(FileAttachment|RichMedia|Screen|Movie|Sound|3D)$/.test(kind ?? ""))
      kept.push(entry);
  }
  page.set(name("Annots"), kept);
};
