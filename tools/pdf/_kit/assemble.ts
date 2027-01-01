import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFHexString,
  PDFNull,
  PDFPageLeaf,
  PDFPageTree,
  PDFRef,
  PDFStream,
  type PDFContext,
  type PDFObject,
} from "@cantoo/pdf-lib";

import { Problem } from "./problems";
import {
  name,
  readArray,
  readDict,
  readName,
  readText,
  writeBookmarks,
  type Annotation,
  type Bookmark,
  type PageNode,
  type Structure,
} from "./structure";
import { trimResources } from "./trim-resources";

/** A page of the new file: one from a source, turned if wanted, or an empty one. Sizes are in points. */
export type Pick =
  | { source: number; page: number; turn?: number }
  | { blank: true; width: number; height: number };

export type AssembleOptions = {
  /** Titles for the sources. When given, each source gets a bookmark of its own that holds its others. */
  titles?: readonly string[];
  /** Leaves out all bookmarks. */
  withoutBookmarks?: boolean;
  /** Stops when a page can't be checked for things that only left-out pages show. */
  strict?: boolean;
};

/** Brings any angle into 0, 90, 180 or 270. */
export const quarterTurn = (degrees: number): number =>
  (((Math.round(degrees / 90) * 90) % 360) + 360) % 360;

/** Reads how far a page is turned when shown. */
export const readTurn = (page: PageNode): number =>
  quarterTurn(page.page.getRotation().angle);

/** Entries that lead from a page to the rest of its file. */
const PAGE_LINKS = new Set(["Parent", "Annots", "StructParents", "B"]);

/** Copies objects between files. References on the replaced list lead elsewhere; dropped ones vanish from lists. */
const createCopier = (
  from: PDFContext,
  to: PDFContext,
  replaced: ReadonlyMap<PDFRef, PDFObject>,
  dropped: ReadonlySet<PDFObject>,
) => {
  const copies = new Map<PDFRef, PDFRef>();
  const queue: [PDFRef, PDFRef][] = [];

  /** Copies one object; whatever it refers to is copied by `finish`. */
  const copy = (object: PDFObject): PDFObject => {
    if (object instanceof PDFRef) {
      if (dropped.has(object)) return PDFNull;
      const other = replaced.get(object) ?? copies.get(object);
      if (other) return other;
      const ref = to.nextRef();
      copies.set(object, ref);
      queue.push([object, ref]);
      return ref;
    }
    if (object instanceof PDFDict) {
      const result = object.clone(to);
      result.delete(name("StructParent"));
      for (const [key, value] of result.entries()) result.set(key, copy(value));
      return result;
    }
    if (object instanceof PDFArray) {
      const result = PDFArray.withContext(to);
      for (const item of object.asArray())
        if (!dropped.has(item)) result.push(copy(item));
      return result;
    }
    if (object instanceof PDFStream) {
      const result = object.clone(to);
      for (const [key, value] of result.dict.entries())
        result.dict.set(key, copy(value));
      return result;
    }
    return object.clone();
  };

  /** Copies everything that was referred to. A queue, because chains can be too long for recursion. */
  const finish = () => {
    for (let next = queue.pop(); next; next = queue.pop()) {
      const object = from.lookup(next[0]);
      to.assign(next[1], object ? copy(object) : PDFNull);
    }
  };

  return { copy, finish, copyOf: (ref: PDFRef) => copies.get(ref) };
};

type Copier = ReturnType<typeof createCopier>;

/** Climbs from a form box to the field it belongs to, listing every step. */
const fieldPath = (context: PDFContext, entry: PDFRef): PDFRef[] => {
  const path = [entry];
  for (;;) {
    const dict = context.lookup(path[path.length - 1]);
    const parent = dict instanceof PDFDict && dict.get(name("Parent"));
    if (!(parent instanceof PDFRef) || path.includes(parent)) return path;
    path.push(parent);
  }
};

/** Lists a field and all the fields and boxes below it. */
const fieldTree = (context: PDFContext, roots: readonly PDFRef[]): PDFRef[] => {
  const found = new Set<PDFRef>();
  const queue = [...roots];
  while (queue.length) {
    const ref = queue.pop()!;
    if (found.has(ref)) continue;
    found.add(ref);
    const dict = context.lookup(ref);
    if (dict instanceof PDFDict)
      for (const kid of readArray(dict, "Kids")?.asArray() ?? [])
        if (kid instanceof PDFRef) queue.push(kid);
  }
  return [...found];
};

/** Takes the value out of signed fields. Changing a file breaks its signatures, and a broken one raises alarms. */
const clearSignatures = (context: PDFContext, fields: readonly PDFRef[]) => {
  let count = 0;
  for (const ref of fields) {
    const dict = context.lookup(ref);
    if (
      dict instanceof PDFDict &&
      readName(dict, "FT") === "Sig" &&
      dict.delete(name("V"))
    )
      count += 1;
  }
  return count;
};

/** Turns a copied form box into a picture of itself, for the second copy of a page. */
const freezeWidget = (dict: PDFDict): void => {
  dict.set(name("Subtype"), name("Stamp"));
  for (const key of [
    "Parent",
    "FT",
    "T",
    "TU",
    "TM",
    "Ff",
    "V",
    "DV",
    "AA",
    "A",
    "MK",
    "DA",
  ])
    dict.delete(name(key));
};

/** Adds the resources of a second form to the first, leaving names that are taken alone. */
const mergeResources = (into: PDFDict, from: PDFDict): void => {
  for (const [kind, value] of from.entries()) {
    const added = from.context.lookup(value);
    const present = into.lookup(kind);
    if (!present) into.set(kind, value);
    else if (added instanceof PDFDict && present instanceof PDFDict)
      for (const [key, item] of added.entries())
        if (!present.has(key)) present.set(key, item);
  }
};

/** Joins the layer settings of two files, so hidden layers stay hidden. */
const mergeLayers = (into: PDFDict, from: PDFDict): void => {
  /** Adds the items of one list to the other. */
  const append = (
    to: PDFDict | undefined,
    source: PDFDict | undefined,
    key: string,
  ) => {
    const items = readArray(source, key);
    if (!to || !items) return;
    const list = readArray(to, key);
    if (list) items.asArray().forEach((item) => list.push(item));
    else to.set(name(key), items);
  };
  append(into, from, "OCGs");
  for (const key of ["ON", "OFF", "Order", "Locked", "RBGroups", "AS"])
    append(readDict(into, "D"), readDict(from, "D"), key);
};

/** Keeps the bookmarks whose pages are in the new file, and those that hold such bookmarks. */
const keepBookmarks = (
  bookmarks: readonly Bookmark[],
  copyTarget: (target: PDFArray) => PDFArray | undefined,
  copyAction: (action: PDFObject) => PDFObject,
): Bookmark[] =>
  bookmarks.flatMap(({ title, target, action, children }) => {
    const kept = keepBookmarks(children, copyTarget, copyAction);
    const place = target && copyTarget(target);
    const link = action && copyAction(action);
    return place || link || kept.length
      ? { title, target: place, action: link, children: kept }
      : [];
  });

/** Sets the pages of a file to exactly this list. */
export const setPages = (
  document: PDFDocument,
  refs: readonly PDFRef[],
): void => {
  const { context, catalog } = document;
  const root = context.nextRef();
  // A flat list is fine for readers, and nothing can go wrong with nested counts.
  const tree = PDFPageTree.withContext(context);
  tree.set(name("Kids"), context.obj([...refs]));
  tree.set(name("Count"), context.obj(refs.length));
  context.assign(root, tree);
  for (const ref of refs)
    context.lookup(ref, PDFDict).set(name("Parent"), root);
  catalog.set(name("Pages"), root);
};

/** Copies settings of the file itself that still hold when only some of its pages are kept. */
const copyFileSettings = (
  { document }: Structure,
  target: PDFDocument,
  copier: Copier,
) => {
  const info = document.context.lookup(document.context.trailerInfo.Info);
  if (info instanceof PDFDict)
    target.context.trailerInfo.Info = target.context.register(
      copier.copy(info),
    );
  for (const key of ["Lang", "ViewerPreferences"]) {
    const value = document.catalog.get(name(key));
    if (value) target.catalog.set(name(key), copier.copy(value));
  }
};

/**
 * Builds a new PDF from pages of others. Links, bookmarks, layers and form fields that belong to the
 * chosen pages come along. Nothing of the other pages does, not even through a link that led to them.
 */
export const assemble = async (
  sources: readonly Structure[],
  picks: readonly Pick[],
  { titles, withoutBookmarks, strict }: AssembleOptions = {},
): Promise<PDFDocument> => {
  const result = await PDFDocument.create({ updateMetadata: false });
  const { context } = result;
  const refs = picks.map(() => context.nextRef());
  const bookmarks: Bookmark[] = [];
  const fieldNames = new Set<string>();
  let form: PDFDict | undefined;
  let layers: PDFDict | undefined;

  picks.forEach((pick, index) => {
    if (!("blank" in pick)) return;
    const leaf = PDFPageLeaf.withContextAndParent(context, refs[index]);
    leaf.set(name("MediaBox"), context.obj([0, 0, pick.width, pick.height]));
    context.assign(refs[index], leaf);
  });

  sources.forEach((source, sourceIndex) => {
    const from = source.document.context;
    /** The first place of each page in the new file; links lead there. */
    const first = new Map<PDFRef, number>();
    picks.forEach((pick, index) => {
      if ("blank" in pick || pick.source !== sourceIndex) return;
      const { ref } = source.pages[pick.page].page;
      if (!first.has(ref)) first.set(ref, index);
    });
    if (!first.size) return;
    // What only the other pages show must not come along in a list that all pages share.
    if (first.size < source.pages.length) {
      const kept = source.pages.filter(({ page }) => first.has(page.ref));
      const unread = trimResources(from, kept);
      if (strict && unread.size)
        throw new Problem(
          `Page ${source.pages.indexOf([...unread][0]) + 1} can't be checked for hidden remains. Choose to turn every page into a picture.`,
        );
    }

    const replaced = new Map<PDFRef, PDFObject>();
    const dropped = new Set<PDFObject>();
    const keptFields = new Set<PDFRef>();
    const rootFields = new Set<PDFRef>();
    /** Whether a link leads to a page that isn't in the new file. */
    const isDead = ({ target }: Annotation) => !!target && !first.has(target);
    for (const { page, annotations } of source.pages) {
      const place = first.get(page.ref);
      replaced.set(page.ref, place === undefined ? PDFNull : refs[place]);
      for (const annotation of annotations) {
        const { entry, kind } = annotation;
        if (place === undefined || isDead(annotation)) dropped.add(entry);
        else if (kind === "Widget" && entry instanceof PDFRef) {
          const path = fieldPath(from, entry);
          path.forEach((ref) => keptFields.add(ref));
          rootFields.add(path[path.length - 1]);
        }
      }
    }
    for (const ref of fieldTree(from, source.fields))
      if (!keptFields.has(ref)) dropped.add(ref);

    const copier = createCopier(from, context, replaced, dropped);

    picks.forEach((pick, index) => {
      if ("blank" in pick || pick.source !== sourceIndex) return;
      const { page, annotations } = source.pages[pick.page];
      const again = first.get(page.ref) !== index;
      const leaf = page.node.clone(context);
      for (const key of leaf.keys())
        if (PAGE_LINKS.has(key.decodeText())) leaf.delete(key);
      for (const [key, value] of leaf.entries())
        leaf.set(key, copier.copy(value));
      const turn = quarterTurn(page.getRotation().angle + (pick.turn ?? 0));
      leaf.set(name("Rotate"), context.obj(turn));

      const list = PDFArray.withContext(context);
      for (const { entry, dict, kind } of annotations) {
        // Replies and pop-ups belong to one comment, and a second page can't share them.
        if (dropped.has(entry) || (again && kind === "Popup")) continue;
        if (!again) {
          list.push(copier.copy(entry));
          continue;
        }
        const twin = dict.clone();
        for (const key of ["P", "Popup", "IRT"]) twin.delete(name(key));
        if (kind === "Widget") freezeWidget(twin);
        const copied = copier.copy(twin) as PDFDict;
        copied.set(name("P"), refs[index]);
        list.push(context.register(copied));
      }
      if (list.size()) leaf.set(name("Annots"), list);
      context.assign(refs[index], leaf);
    });

    if (!withoutBookmarks) {
      const kept = keepBookmarks(
        source.bookmarks,
        (target) => {
          const page = target.get(0);
          return page instanceof PDFRef && first.has(page)
            ? (copier.copy(target) as PDFArray)
            : undefined;
        },
        copier.copy,
      );
      const title = titles?.[sourceIndex];
      if (title === undefined) bookmarks.push(...kept);
      else
        bookmarks.push({
          title,
          target: context.obj([
            refs[Math.min(...first.values())],
            "Fit",
          ]) as PDFArray,
          children: kept,
        });
    }

    const settings = source.document.catalog.get(name("OCProperties"));
    const copiedLayers = settings && copier.copy(settings);
    let copiedForm: PDFDict | undefined;
    if (source.form && rootFields.size) {
      const bare = source.form.clone();
      for (const key of ["Fields", "XFA", "SigFlags"]) bare.delete(name(key));
      copiedForm = copier.copy(bare) as PDFDict;
    }
    if (sources.length === 1) copyFileSettings(source, result, copier);
    copier.finish();

    if (copiedLayers) {
      const own = context.lookup(copiedLayers);
      if (own instanceof PDFDict) {
        if (layers) mergeLayers(layers, own);
        else {
          layers = own;
          result.catalog.set(name("OCProperties"), own);
        }
      }
    }
    if (!copiedForm) return;
    const roots = [...rootFields].flatMap((ref) => copier.copyOf(ref) ?? []);
    clearSignatures(context, fieldTree(context, roots));
    for (const root of roots) {
      // Two files may use the same field name, and readers would then show one value in both.
      const field = context.lookup(root, PDFDict);
      const original = readText(field.lookup(name("T"))) ?? "field";
      let unique = original;
      for (let count = 2; fieldNames.has(unique); count += 1)
        unique = `${original}_${count}`;
      fieldNames.add(unique);
      if (unique !== original)
        field.set(name("T"), PDFHexString.fromText(unique));
    }
    if (!form) {
      form = copiedForm;
      form.set(name("Fields"), context.obj([]));
      result.catalog.set(name("AcroForm"), context.register(form));
    } else {
      const resources = readDict(copiedForm, "DR");
      const present = readDict(form, "DR");
      if (resources && present) mergeResources(present, resources);
      else if (resources) form.set(name("DR"), resources);
      if (copiedForm.has(name("NeedAppearances")))
        form.set(name("NeedAppearances"), context.obj(true));
    }
    const fields = readArray(form, "Fields");
    roots.forEach((root) => fields?.push(root));
  });

  setPages(result, refs);
  if (bookmarks.length) writeBookmarks(result, bookmarks);
  return result;
};

/**
 * Changes the order or the turn of pages without leaving any out. The file itself is edited, so all
 * that belongs to it stays: accessibility tags, attachments, bookmarks and form fields.
 */
export const rearrange = (
  structure: Structure,
  pages: readonly { page: number; turn?: number }[],
): PDFDocument => {
  const { document, fields } = structure;
  const { context, catalog } = document;
  for (const { page, turn = 0 } of pages) {
    const node = structure.pages[page];
    if (quarterTurn(turn))
      node.page.node.set(
        name("Rotate"),
        context.obj(quarterTurn(readTurn(node) + turn)),
      );
  }
  if (pages.some(({ page }, index) => page !== index)) {
    setPages(
      document,
      pages.map(({ page }) => structure.pages[page].page.ref),
    );
    // Page labels such as i, ii, iii count from the old places.
    catalog.delete(name("PageLabels"));
  }
  if (clearSignatures(context, fieldTree(context, fields)))
    for (const key of ["Perms", "DSS"]) catalog.delete(name(key));
  readDict(catalog, "AcroForm")?.delete(name("SigFlags"));
  return document;
};

/** Gets a file ready to be saved again with all its pages. Its signatures end, since the file changes. */
export const keepPages = (structure: Structure): PDFDocument =>
  rearrange(
    structure,
    structure.pages.map((_, page) => ({ page })),
  );

/** Builds a file from pages of one other, editing it in place when no page is missing or repeated. */
export const reshape = async (
  structure: Structure,
  picks: readonly Pick[],
): Promise<PDFDocument> => {
  const pages = picks.flatMap((pick) => ("blank" in pick ? [] : [pick]));
  const every =
    pages.length === picks.length &&
    pages.length === structure.pages.length &&
    new Set(pages.map(({ page }) => page)).size === pages.length;
  return every ? rearrange(structure, pages) : assemble([structure], picks);
};
