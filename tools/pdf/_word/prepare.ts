import JSZip from "jszip";

import { addAfter, addBefore, addFirst, addTo } from "./dom";

/** Stand in the text for numbers that are only known once the pages are laid out. */
export const PAGE_MARK = "\ue8f1";
export const TOTAL_MARK = "\ue8f2";

/** Names of bookmarks that tell the layout something about the place they are in. */
export const MARKS = {
  /** Goes before the number of the section that ends here. */
  end: "tr-end-",
  /** The empty paragraph that closes the last section. */
  last: "tr-last",
  /** Row that is repeated on every page of a table. */
  head: "tr-head",
  /** Paragraph that stays with the one after it. */
  keep: "tr-keep",
} as const;

/** Which pages of a section a header or footer is for. */
export type Variant = "default" | "first" | "even";

export type WordSection = {
  /** Whether the first page has a header and footer of its own, or none. */
  hasTitlePage: boolean;
  /** Number of the first page, when the count starts anew. */
  start?: number;
  /** Whether it goes on below the section before, without a new page. */
  isContinuous: boolean;
  /** How page numbers are written, as Word calls it. */
  format?: string;
};

export type Prepared = {
  file: Blob;
  sections: WordSection[];
  /** Pages at the end that only hold a header and footer each, in this order. */
  stubs: { section: number; variant: Variant }[];
  /** Whether even pages have a header and footer of their own. */
  hasEvenPages: boolean;
  /** Whether words are split at the end of lines. */
  hasHyphens: boolean;
  /** Things in the document that aren't drawn, or not as Word does. */
  found: { comments: boolean; changes: boolean };
};

/** Signs of the fonts Symbol and Wingdings that stand for bullets, and what they look like. */
const BULLETS: Readonly<Record<string, string>> = {
  "\uf0b7": "•",
  "\uf0a7": "▪",
  "\uf0d8": "➢",
  "\uf0fc": "✓",
  "\uf076": "❖",
  "\uf0e0": "→",
  "\uf0a8": "□",
  "\uf06f": "□",
  "\uf0be": "–",
};

/** Lists the elements of a name inside another one, whatever version of the format they belong to. */
const all = (parent: Document | Element, name: string): Element[] => [
  ...parent.getElementsByTagNameNS("*", name),
];

/** Finds a direct child by name. */
const child = (parent: Element | undefined, name: string) =>
  parent && [...parent.children].find(({ localName }) => localName === name);

/** Reads an attribute, which has the same prefix as the elements. */
const read = (
  element: Element | undefined,
  name: string,
): string | undefined =>
  element
    ? [...element.attributes].find(({ localName }) => localName === name)?.value
    : undefined;

/** Whether a switch is there and not turned off. */
const isOn = (element: Element | undefined): boolean =>
  Boolean(element) && !/^(?:0|false|off)$/i.test(read(element, "val") ?? "");

/** Makes an element of the main format. */
const make = (
  document: Document,
  name: string,
  attributes: Record<string, string> = {},
): Element => {
  const space = document.documentElement.namespaceURI;
  const element = document.createElementNS(space, `w:${name}`);
  for (const [key, value] of Object.entries(attributes))
    element.setAttributeNS(space, `w:${key}`, value);
  return element;
};

/** Makes a run of text that looks like another one. */
const makeRun = (document: Document, like: Element, text: string): Element => {
  const run = make(document, "r");
  const look = child(like, "rPr");
  if (look) addTo(run, [look.cloneNode(true)]);
  const written = make(document, "t");
  written.textContent = text;
  addTo(run, [written]);
  return run;
};

/** Leaves a bookmark in a paragraph that the layout can find. */
const mark = (paragraph: Element | undefined, name: string): void => {
  if (!paragraph) return;
  const { ownerDocument: document } = paragraph;
  const look = child(paragraph, "pPr");
  const bookmark = make(document, "bookmarkStart", { id: "0", name });
  if (look) addAfter(look, bookmark);
  else addFirst(paragraph, bookmark);
};

/** Says which mark takes the place of a field, if it is one that counts pages. */
const markOf = (instruction: string): string | undefined => {
  const [name] = instruction.trim().toUpperCase().split(/\s+/);
  if (name === "PAGE") return PAGE_MARK;
  return name === "NUMPAGES" || name === "SECTIONPAGES"
    ? TOTAL_MARK
    : undefined;
};

/** Puts marks where a document counts its pages. All other fields keep the text they had when they were saved. */
export const markFields = (document: Document): void => {
  for (const field of all(document, "fldSimple")) {
    const [first] = all(field, "r");
    const sign = markOf(read(field, "instr") ?? "");
    if (sign && first) field.replaceWith(makeRun(document, first, sign));
    else field.replaceWith(...field.childNodes);
  }
  for (const paragraph of all(document, "p")) {
    type Field = { code: string; isShown: boolean; shown: Element[] };
    const open: Field[] = [];
    for (const run of all(paragraph, "r")) {
      // A text box inside a paragraph has paragraphs of its own.
      if (run.closest("p, w\\:p") && all(run, "p").length) continue;
      const step = read(child(run, "fldChar"), "fldCharType");
      const field = open.at(-1);
      if (step === "begin") open.push({ code: "", isShown: false, shown: [] });
      else if (field && step === "separate") field.isShown = true;
      else if (field && step === "end") {
        const sign = markOf(field.code);
        if (sign) {
          addBefore(run, makeRun(document, field.shown[0] ?? run, sign));
          for (const old of field.shown) old.remove();
        }
        open.pop();
      } else if (field?.isShown) field.shown.push(run);
      else if (field)
        field.code += all(run, "instrText")
          .map(({ textContent }) => textContent)
          .join("");
    }
  }
};

/** Finds the styles whose paragraphs stay with the next one, such as headings. */
const findKept = (styles: Document | undefined): Set<string> => {
  const kept = new Set<string>();
  if (!styles) return kept;
  const list = all(styles, "style").map((style) => ({
    id: read(style, "styleId") ?? "",
    base: read(child(style, "basedOn"), "val"),
    keep: child(child(style, "pPr"), "keepNext"),
  }));
  // Styles build on each other, a few levels deep at most.
  for (let round = 0; round < 5; round += 1)
    for (const { id, base, keep } of list)
      if (keep ? isOn(keep) : base && kept.has(base)) kept.add(id);
  return kept;
};

/** Finds the tab stops that each style brings along, those of the styles it builds on included. */
const findTabs = (styles: Document | undefined): Map<string, Element[]> => {
  const found = new Map<string, Element[]>();
  const list = styles ? all(styles, "style") : [];
  const byId = new Map(list.map((style) => [read(style, "styleId"), style]));
  for (const style of list) {
    const stops: Element[] = [];
    let at: Element | undefined = style;
    for (let level = 0; at && level < 10; level += 1) {
      stops.push(...(child(child(at, "pPr"), "tabs")?.children ?? []));
      at = byId.get(read(child(at, "basedOn"), "val"));
    }
    if (stops.length) found.set(read(style, "styleId") ?? "", stops);
  }
  return found;
};

/** Writes the tab stops of styles into the paragraphs, since docx-preview only looks there. */
const copyTabs = (
  document: Document,
  tabs: ReadonlyMap<string, Element[]>,
): void => {
  for (const paragraph of all(document, "p")) {
    const look = child(paragraph, "pPr");
    if (!look) continue;
    const stops = [
      ...(tabs.get(read(child(look, "pStyle"), "val") ?? "") ?? []),
    ];
    // In a paragraph with a hanging first line, a tab leads to the edge of the other lines.
    const indent = child(look, "ind");
    const left = read(indent, "left") ?? read(indent, "start");
    if (left && Number(read(indent, "hanging")) > 0)
      stops.push(make(document, "tab", { val: "left", pos: left }));
    if (!stops.length) continue;
    let own = child(look, "tabs");
    if (!own) {
      own = make(document, "tabs");
      addTo(look, [own]);
    }
    const taken = new Set([...own.children].map((stop) => read(stop, "pos")));
    addTo(
      own,
      stops
        .filter((stop) => !taken.has(read(stop, "pos")))
        .map((stop) => document.importNode(stop, true)),
    );
  }
};

/** Marks rows and paragraphs that are treated in a special way where a page ends. */
const markBreaks = (document: Document, kept: ReadonlySet<string>): void => {
  for (const row of all(document, "tr"))
    if (isOn(child(child(row, "trPr"), "tblHeader")))
      mark(all(row, "p")[0], MARKS.head);
  for (const paragraph of all(document, "p")) {
    const look = child(paragraph, "pPr");
    const own = child(look, "keepNext");
    const style = read(child(look, "pStyle"), "val") ?? "";
    if (own ? isOn(own) : kept.has(style)) mark(paragraph, MARKS.keep);
  }
};

const VARIANTS: readonly Variant[] = ["default", "first", "even"];

/** Notes where sections end and starts new pages between them, then adds a page for every header and footer. */
export const splitSections = (
  document: Document,
): Pick<Prepared, "sections" | "stubs"> => {
  const [body] = all(document, "body");
  const last = child(body, "sectPr");
  const ends = all(document, "sectPr").filter(
    ({ parentElement: parent }) =>
      parent === body ||
      (parent?.localName === "pPr" &&
        parent.parentElement?.parentElement === body),
  );
  if (!body || !last) return { sections: [], stubs: [] };

  type Refs = Record<"header" | "footer", Partial<Record<Variant, Element>>>;
  let refs: Refs = { header: {}, footer: {} };
  const found = ends.map((end) => {
    // A section without a header of its own takes over that of the one before.
    refs = { header: { ...refs.header }, footer: { ...refs.footer } };
    for (const kind of ["header", "footer"] as const)
      for (const ref of [...end.children].filter(
        ({ localName }) => localName === `${kind}Reference`,
      )) {
        refs[kind][(read(ref, "type") ?? "default") as Variant] = ref;
        ref.remove();
      }
    const count = child(end, "pgNumType");
    const start = read(count, "start");
    return {
      end,
      refs,
      section: {
        isContinuous: read(child(end, "type"), "val") === "continuous",
        hasTitlePage: isOn(child(end, "titlePg")),
        start: start === undefined ? undefined : Number(start),
        format: read(count, "fmt"),
      } satisfies WordSection,
    };
  });

  /** Ends a page after a paragraph. */
  const breakAfter = (paragraph: Element) => {
    const run = make(document, "r");
    addTo(run, [make(document, "br", { type: "page" })]);
    addTo(paragraph, [run]);
  };

  found.forEach(({ end }, index) => {
    const paragraph = end.parentElement!.parentElement!;
    const next = found[index + 1];
    if (end === last || !next) return;
    mark(paragraph, `${MARKS.end}${index}`);
    if (!next.section.isContinuous) breakAfter(paragraph);
  });

  const stubs: Prepared["stubs"] = [];
  const pages: Element[] = [];
  found.forEach(({ end, refs: own }, section) => {
    for (const variant of VARIANTS) {
      const [header, footer] = [own.header[variant], own.footer[variant]];
      if (!header && !footer) continue;
      const copy = end.cloneNode(true) as Element;
      for (const name of ["titlePg", "type"]) child(copy, name)?.remove();
      for (const ref of [footer, header])
        if (ref) {
          const plain = ref.cloneNode() as Element;
          plain.setAttributeNS(ref.namespaceURI, "w:type", "default");
          addFirst(copy, plain);
        }
      stubs.push({ section, variant });
      pages.push(copy);
    }
  });
  if (stubs.length) {
    /** Makes an empty paragraph that ends a section. */
    const close = (end: Element) => {
      const paragraph = make(document, "p");
      const look = make(document, "pPr");
      addTo(look, [end]);
      addTo(paragraph, [look]);
      return paragraph;
    };
    const closing = close(last);
    mark(closing, MARKS.last);
    breakAfter(closing);
    addTo(body, [closing]);
    pages.forEach((end, index) => {
      if (index === pages.length - 1) {
        addTo(body, [make(document, "p"), end]);
        return;
      }
      const stub = close(end);
      breakAfter(stub);
      addTo(body, [stub]);
    });
  }
  return { sections: found.map(({ section }) => section), stubs };
};

/** Gives bullets of symbol fonts a sign that every device has. */
const mendBullets = (numbering: Document): void => {
  for (const level of all(numbering, "lvl")) {
    const text = child(level, "lvlText");
    const sign = BULLETS[read(text, "val") ?? ""];
    if (!text || !sign) continue;
    text.setAttributeNS(text.namespaceURI, "w:val", sign);
    child(child(level, "rPr"), "rFonts")?.remove();
  }
};

/** Says in plain words why a file can't be opened. */
const refuse = async (file: Blob): Promise<never> => {
  const start = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  // Both old Word files and new ones with a password are wrapped like this.
  const isWrapped = start[0] === 0xd0 && start[1] === 0xcf;
  throw new Error(
    isWrapped
      ? "This is an old .doc file, or a document with a password. Open it in Word, Google Docs or LibreOffice and save it as .docx without a password."
      : "This isn't a Word document, or it is damaged. The tool opens .docx files.",
  );
};

/** Gets a Word document ready to be drawn: page numbers, sections, headers and bullets are put in a form that can be laid out. */
export const prepareWord = async (file: Blob): Promise<Prepared> => {
  const zip = await JSZip.loadAsync(await file.arrayBuffer()).catch(() =>
    refuse(file),
  );
  const parser = new DOMParser();
  const changed = new Map<string, Document>();
  /** Opens one part of the document for changes. */
  const open = async (path: string): Promise<Document | undefined> => {
    const text = await zip.file(path)?.async("string");
    if (!text) return undefined;
    const part = parser.parseFromString(text, "application/xml");
    if (part.getElementsByTagName("parsererror").length) return undefined;
    changed.set(path, part);
    return part;
  };

  const links = await open("_rels/.rels");
  const target = links
    ? all(links, "Relationship").find((link) =>
        read(link, "Type")?.endsWith("/officeDocument"),
      )
    : undefined;
  const path = (read(target, "Target") ?? "word/document.xml").replace(
    /^\//,
    "",
  );
  const document = await open(path);
  if (!document || !all(document, "body").length) return refuse(file);

  const folder = path.replace(/[^/]*$/, "");
  const [styles, numbering, settings] = await Promise.all(
    ["styles.xml", "numbering.xml", "settings.xml"].map((name) =>
      open(folder + name),
    ),
  );
  const edges = await Promise.all(
    Object.keys(zip.files)
      .filter((name) => /\/(?:header|footer)\d*\.xml$/.test(`/${name}`))
      .map(open),
  );
  const tabs = findTabs(styles);
  for (const part of [document, ...edges])
    if (part) {
      markFields(part);
      copyTabs(part, tabs);
    }
  for (const old of all(document, "lastRenderedPageBreak")) old.remove();
  markBreaks(document, findKept(styles));
  if (numbering) mendBullets(numbering);
  const { sections, stubs } = splitSections(document);

  const writer = new XMLSerializer();
  for (const [name, part] of changed)
    zip.file(name, writer.serializeToString(part));
  return {
    file: await zip.generateAsync({ type: "blob" }),
    sections,
    stubs,
    hasEvenPages: Boolean(
      settings && isOn(all(settings, "evenAndOddHeaders")[0]),
    ),
    hasHyphens: Boolean(settings && isOn(all(settings, "autoHyphenation")[0])),
    found: {
      comments: all(document, "commentReference").length > 0,
      changes: all(document, "ins").length + all(document, "del").length > 0,
    },
  };
};
