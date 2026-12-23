import {
  PDFArray,
  PDFDict,
  PDFHexString,
  PDFName,
  PDFRef,
  PDFString,
  type PDFContext,
  type PDFDocument,
  type PDFObject,
  type PDFPage,
} from "@cantoo/pdf-lib";

/** One entry of a PDF's bookmarks. */
export type Bookmark = {
  title: string;
  /** Where it leads: the page, then how to show it, as PDF writes it. */
  target?: PDFArray;
  /** An action other than going to a page, such as opening a web address. */
  action?: PDFObject;
  children: Bookmark[];
};

/** An annotation on a page: a link, a comment, a form field and so on. */
export type Annotation = {
  /** What the page's list holds, usually a reference. */
  entry: PDFObject;
  dict: PDFDict;
  kind: string | undefined;
  /** The page a link leads to, when it leads to one in the same file. */
  target?: PDFRef;
};

export type PageNode = { page: PDFPage; annotations: Annotation[] };

/** What has to be known about a PDF before its pages can be taken apart. */
export type Structure = {
  document: PDFDocument;
  pages: PageNode[];
  bookmarks: Bookmark[];
  /** The top-level form fields. */
  fields: PDFRef[];
  form: PDFDict | undefined;
};

/** Shorthand for a PDF name. */
export const name = (text: string): PDFName => PDFName.of(text);

/** Reads a text string of either kind; anything else gives undefined. */
export const readText = (object: PDFObject | undefined): string | undefined =>
  object instanceof PDFString || object instanceof PDFHexString
    ? object.decodeText()
    : undefined;

/** Reads a dictionary entry as a name without its slash. */
export const readName = (dict: PDFDict, key: string): string | undefined => {
  const value = dict.lookup(name(key));
  return value instanceof PDFName ? value.decodeText() : undefined;
};

/** Looks up a dictionary entry, or gives undefined when it is something else. */
export const readDict = (
  dict: PDFDict | undefined,
  key: string,
): PDFDict | undefined => {
  const value = dict?.lookup(name(key));
  return value instanceof PDFDict ? value : undefined;
};

/** Looks up an array entry, or gives undefined when it is something else. */
export const readArray = (
  dict: PDFDict | undefined,
  key: string,
): PDFArray | undefined => {
  const value = dict?.lookup(name(key));
  return value instanceof PDFArray ? value : undefined;
};

/** Collects the named places of a file, from both ways PDF has of listing them. */
const readNamedPlaces = (document: PDFDocument): Map<string, PDFObject> => {
  const { context, catalog } = document;
  const places = new Map<string, PDFObject>();
  for (const [key, value] of readDict(catalog, "Dests")?.entries() ?? [])
    places.set(key.decodeText(), value);

  const seen = new Set<PDFDict>();
  const queue = [readDict(readDict(catalog, "Names"), "Dests")];
  while (queue.length) {
    const node = queue.pop();
    if (!node || seen.has(node)) continue;
    seen.add(node);
    const pairs = readArray(node, "Names")?.asArray() ?? [];
    for (let index = 0; index + 1 < pairs.length; index += 2) {
      const key = readText(context.lookup(pairs[index]));
      if (key !== undefined) places.set(key, pairs[index + 1]);
    }
    for (const kid of readArray(node, "Kids")?.asArray() ?? []) {
      const next = context.lookup(kid);
      if (next instanceof PDFDict) queue.push(next);
    }
  }
  return places;
};

/** Turns any way of naming a place into the array that says which page it is on. */
const resolvePlace = (
  context: PDFContext,
  places: Map<string, PDFObject>,
  value: PDFObject | undefined,
): PDFArray | undefined => {
  let place = value && context.lookup(value);
  const key =
    place instanceof PDFName ? place.decodeText() : readText(place ?? value);
  if (key !== undefined) {
    const found = places.get(key);
    place = found && context.lookup(found);
  }
  if (place instanceof PDFDict) place = place.lookup(name("D"));
  return place instanceof PDFArray && place.size() > 0 ? place : undefined;
};

/** Reads the place that a link or bookmark leads to inside the same file. */
const readTarget = (
  context: PDFContext,
  places: Map<string, PDFObject>,
  dict: PDFDict,
): PDFArray | undefined => {
  const action = readDict(dict, "A");
  if (action)
    return readName(action, "S") === "GoTo"
      ? resolvePlace(context, places, action.get(name("D")))
      : undefined;
  return resolvePlace(context, places, dict.get(name("Dest")));
};

/** Reads bookmarks as a tree, coping with lists that loop. */
const readBookmarks = (
  document: PDFDocument,
  places: Map<string, PDFObject>,
): Bookmark[] => {
  const seen = new Set<PDFDict>();
  /** Reads the entries of one level. */
  const readLevel = (parent: PDFDict | undefined): Bookmark[] => {
    const level: Bookmark[] = [];
    let item = readDict(parent, "First");
    while (item && !seen.has(item)) {
      seen.add(item);
      const target = readTarget(document.context, places, item);
      level.push({
        title: readText(item.lookup(name("Title"))) ?? "",
        target,
        action:
          !target && readName(readDict(item, "A") ?? item, "S") === "URI"
            ? item.get(name("A"))
            : undefined,
        children: readLevel(item),
      });
      item = readDict(item, "Next");
    }
    return level;
  };
  return readLevel(readDict(document.catalog, "Outlines"));
};

/** Reads the annotations of a page, and writes named link targets as plain page targets. */
const readAnnotations = (
  document: PDFDocument,
  page: PDFPage,
  places: Map<string, PDFObject>,
): Annotation[] =>
  (readArray(page.node, "Annots")?.asArray() ?? []).flatMap((entry) => {
    const dict = document.context.lookup(entry);
    if (!(dict instanceof PDFDict)) return [];
    const kind = readName(dict, "Subtype");
    const place =
      kind === "Link" ? readTarget(document.context, places, dict) : undefined;
    if (place) {
      // A named place would be lost with the list of names, so the link gets the page itself.
      dict.delete(name("A"));
      dict.set(name("Dest"), place);
    }
    const target = place?.get(0);
    return {
      entry,
      dict,
      kind,
      target: target instanceof PDFRef ? target : undefined,
    };
  });

/** Copies what a page takes over from the page tree into the page, so that it can stand alone. */
const settleInherited = (page: PDFPage): void => {
  for (const key of ["Resources", "MediaBox", "CropBox", "Rotate"]) {
    const value = page.node.getInheritableAttribute(name(key));
    if (value && !page.node.has(name(key))) page.node.set(name(key), value);
  }
};

/** Reads pages, links, bookmarks and form fields, once for each opened file. */
export const readStructure = (document: PDFDocument): Structure => {
  const places = readNamedPlaces(document);
  const form = readDict(document.catalog, "AcroForm");
  return {
    document,
    pages: document.getPages().map((page) => {
      settleInherited(page);
      return { page, annotations: readAnnotations(document, page, places) };
    }),
    bookmarks: readBookmarks(document, places),
    form,
    fields: (readArray(form, "Fields")?.asArray() ?? []).filter(
      (field) => field instanceof PDFRef,
    ),
  };
};

/** Writes bookmarks into a file, all closed, and shows them when the file is opened. */
export const writeBookmarks = (
  document: PDFDocument,
  bookmarks: readonly Bookmark[],
): void => {
  if (!bookmarks.length) return;
  const { context, catalog } = document;
  /** Writes one level and gives the references of its entries. */
  const writeLevel = (level: readonly Bookmark[], parent: PDFRef): PDFRef[] => {
    const refs = level.map(() => context.nextRef());
    level.forEach((bookmark, index) => {
      const item = context.obj({}) as PDFDict;
      item.set(name("Title"), PDFHexString.fromText(bookmark.title));
      item.set(name("Parent"), parent);
      if (index > 0) item.set(name("Prev"), refs[index - 1]);
      if (index < refs.length - 1) item.set(name("Next"), refs[index + 1]);
      if (bookmark.target) item.set(name("Dest"), bookmark.target);
      else if (bookmark.action) item.set(name("A"), bookmark.action);
      const kids = writeLevel(bookmark.children, refs[index]);
      if (kids.length) {
        item.set(name("First"), kids[0]);
        item.set(name("Last"), kids[kids.length - 1]);
        item.set(name("Count"), context.obj(-kids.length));
      }
      context.assign(refs[index], item);
    });
    return refs;
  };
  const root = context.nextRef();
  const top = writeLevel(bookmarks, root);
  context.assign(
    root,
    context.obj({
      Type: "Outlines",
      First: top[0],
      Last: top[top.length - 1],
      Count: top.length,
    }),
  );
  catalog.set(name("Outlines"), root);
  catalog.set(name("PageMode"), name("UseOutlines"));
};
