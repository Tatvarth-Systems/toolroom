import { readExif } from "@/tools/security/_kit/exif";
import { splitImage } from "@/tools/security/_kit/image-parts";
import { removeMetadata } from "@/tools/security/image-metadata-remover/logic";

import { openOffice, type Office, type Relation } from "../_kit/office";
import { listPages } from "../_kit/office-pictures";
import { explainProblem } from "../_kit/problems";
import { splitName } from "../_kit/safe-path";
import type { Failure, MadeFile, Report } from "../_kit/types";
import {
  changeAttribute,
  findAll,
  parseXml,
  readAttribute,
  removeAll,
  textOf,
  walkXml,
  type XmlNode,
} from "../_kit/xml";
import { acceptChanges, isChange } from "./changes";
import {
  listPeople,
  readableDate,
  type CleanOptions,
  type OfficeReport,
} from "./logic";

/** Properties in docProps/core.xml and docProps/app.xml that say something about people or history. */
const PROPERTIES: Record<string, string> = {
  creator: "Author",
  lastModifiedBy: "Last changed by",
  title: "Title",
  subject: "Subject",
  keywords: "Keywords",
  description: "Remarks",
  category: "Category",
  contentStatus: "Status",
  created: "Created",
  modified: "Last changed",
  lastPrinted: "Last printed",
  revision: "Times saved",
  version: "Version",
  identifier: "Identifier",
  language: "Language",
  Manager: "Manager",
  Company: "Company",
  Template: "Template",
  TotalTime: "Minutes of editing",
  HyperlinkBase: "Base for links",
};
/** Those of docProps/app.xml. */
const APP = ["Manager", "Company", "Template", "TotalTime", "HyperlinkBase"];

/** Values that say nothing. */
const EMPTY = /^(|0|Normal(\.dotm)?|Office Theme|Microsoft Office User)$/;

/** Links to comments and to the lists of the people who wrote them. */
const COMMENTS =
  /^(comments|commentsExtended|commentsIds|commentsExtensible|threadedComments?|commentAuthors|authors|people|person)$/;

/** Prefix of properties in which organisations keep sensitivity labels. */
const LABEL = /^MSIP_Label/i;

/** Parts of a Word file that hold text. */
const STORIES =
  /^word\/(document|header|footer|footnotes|endnotes|comments)\d*\.xml$/;

/** Links to pictures, whatever shows them. */
const PICTURE = /\.(jpe?g|jfif|png|webp|heic|avif)$/;

/** Finds the first part of a type, as linked from anywhere. */
const targetsOf = (office: Office, types: RegExp): string[] =>
  [
    ...new Set(
      ["", ...office.parts()].flatMap((from) =>
        office
          .relations(from)
          .filter(({ type, outside }) => !outside && types.test(type))
          .map(({ target }) => target),
      ),
    ),
  ].filter((key) => office.parts().includes(key));

/** Counts words that come up, without repeats and empty ones. */
const unique = (names: readonly (string | undefined)[]): string[] => [
  ...new Set(names.flatMap((name) => (name?.trim() ? [name.trim()] : []))),
];

/** Reads the properties of a file. */
const readDetails = async (office: Office) => {
  const details: OfficeReport["details"] = [];
  let label = office.parts().some((key) => key.endsWith("labelinfo.xml"));
  for (const key of targetsOf(
    office,
    /^(core-properties|extended-properties)$/,
  ))
    walkXml(await office.readXml(key), (node) => {
      const name = PROPERTIES[node.name];
      const value = textOf(node).trim();
      if (name && !EMPTY.test(value))
        details.push({ label: name, value: readableDate(value) });
    });
  for (const key of targetsOf(office, /^custom-properties$/))
    for (const node of findAll(await office.readXml(key), "property")) {
      const name = readAttribute(node, "name") ?? "";
      if (LABEL.test(name)) label = true;
      else details.push({ label: name, value: textOf(node).trim() });
    }
  if (targetsOf(office, /^thumbnail$/).length)
    details.push({
      label: "Preview picture",
      value: "The first page, as it was",
    });
  const editors = await readEditors(office);
  if (editors.length)
    details.push({ label: "Edited by", value: listPeople(editors) });
  // Where the file lay, which often holds the name of the account.
  for (const place of await readPlaces(office))
    details.push({ label: "Folder on a computer", value: place });
  return { details, label };
};

/** PowerPoint keeps a list of recent changes, with the name and account of everyone who made them. */
const CHANGES_INFO = /^changesInfos?$/;

/** Finds names that PowerPoint and Excel note for purposes of their own. */
const readEditors = async (office: Office): Promise<string[]> => {
  const people: (string | undefined)[] = [];
  for (const key of targetsOf(office, CHANGES_INFO))
    for (const node of findAll(await office.readXml(key), "chgData"))
      people.push(readAttribute(node, "name") ?? readAttribute(node, "userId"));
  if (office.kind === "excel" && !office.binary)
    for (const node of findAll(
      await office.readXml(office.main),
      "fileSharing",
    ))
      people.push(readAttribute(node, "userName"));
  return unique(people).filter((name) => name !== "Author");
};

/** Tells whether a link leads to the template a Word file was made from. */
const isTemplate = ({ type, outside }: Relation): boolean =>
  outside && type === "attachedTemplate";

/** Finds paths of the computer on which the file was saved. */
const readPlaces = async (office: Office): Promise<string[]> => {
  const places = office
    .parts()
    .flatMap((key) => office.relations(key).filter(isTemplate))
    .map(({ target }) => target);
  if (office.kind === "excel" && !office.binary)
    for (const node of findAll(await office.readXml(office.main), "absPath"))
      places.push(readAttribute(node, "url") ?? "");
  return unique(places);
};

/** Finds comments and who wrote them. */
const readComments = async (
  office: Office,
): Promise<OfficeReport["comments"]> => {
  let count = 0;
  const people: (string | undefined)[] = [];
  const threaded = targetsOf(office, /^threadedComments?$/);
  for (const key of targetsOf(office, COMMENTS)) {
    if (!key.endsWith(".xml")) continue;
    const xml = await office.readXml(key);
    walkXml(xml, (node) => {
      if (/^(cm|comment|threadedComment)$/.test(node.name)) {
        // Excel keeps a copy of each threaded comment for older versions.
        if (!threaded.length || node.name === "threadedComment") count += 1;
        people.push(readAttribute(node, "w:author"));
      }
      if (/^(cmAuthor|author)$/.test(node.name))
        // Excel notes this name for threaded comments, with a number behind it.
        people.push(
          readAttribute(node, "name") ?? textOf(node).replace(/^tc=\{.*$/, ""),
        );
      if (node.name === "person")
        people.push(
          readAttribute(node, "displayName") ??
            readAttribute(node, "w15:author"),
        );
    });
  }
  return { count, people: unique(people) };
};

/** Finds tracked changes in a Word file, and hidden text. */
const readStories = async (office: Office) => {
  const people: (string | undefined)[] = [];
  let count = 0;
  let hiddenText = false;
  if (office.kind === "word")
    for (const key of office.parts().filter((one) => STORIES.test(one)))
      walkXml(await office.readXml(key), (node) => {
        if (node.name === "vanish" && readAttribute(node, "w:val") !== "0")
          hiddenText = true;
        if (!isChange(node)) return;
        count += 1;
        people.push(readAttribute(node, "w:author"));
      });
  return { changes: { count, people: unique(people) }, hiddenText };
};

/** Lists pictures whose files have camera details or the like. */
const readPictures = async (office: Office) => {
  let withDetails = 0;
  let withPlace = 0;
  for (const key of office.parts().filter((one) => PICTURE.test(one)))
    try {
      const bytes = new Uint8Array(
        await (await office.read(key)).arrayBuffer(),
      );
      if (!removeMetadata(bytes).removed.length) continue;
      withDetails += 1;
      const exif = splitImage(bytes).parts.find(({ kind }) => kind === "exif");
      if (exif && readExif(exif.body).location) withPlace += 1;
    } catch {
      // Damaged or unusual pictures are left alone.
    }
  return { withDetails, withPlace };
};

/** Finds everything in an Office file that tells about people. */
export const inspectOffice = async (file: File): Promise<OfficeReport> => {
  const office = await openOffice(file);
  const pages = ["powerpoint", "excel"].includes(office.kind)
    ? await listPages(office)
    : [];
  const hidden: string[] = [];
  for (const { key, name, hidden: isHidden } of pages) {
    if (office.kind !== "powerpoint") {
      if (isHidden) hidden.push(name);
      continue;
    }
    const [slide] = findAll(await office.readXml(key), "sld");
    if (slide && /^(0|false)$/.test(readAttribute(slide, "show") ?? ""))
      hidden.push(name);
  }
  return {
    name: file.name,
    kind: office.kind,
    ...(await readDetails(office)),
    comments: await readComments(office),
    ...(await readStories(office)),
    notes: targetsOf(office, /^notesSlide$/).length,
    hidden,
    pictures: await readPictures(office),
    links: unique(
      office.parts().flatMap((key) =>
        office
          .relations(key)
          .filter(
            ({ type, outside }) =>
              outside && /^(externalLinkPath|oleObject|package)$/.test(type),
          )
          .map(({ target }) => target),
      ),
    ),
    extraData: targetsOf(office, /^customXml$/).length > 0,
    signed: office.signed,
  };
};

/** Empties the properties, and takes out the preview and paths. */
const cleanDetails = async (office: Office) => {
  for (const key of targetsOf(office, /^core-properties$/)) {
    const xml = await office.readXml(key);
    for (const child of xml.children)
      if (typeof child !== "string") child.children = [];
    office.write(key, xml);
  }
  for (const key of targetsOf(office, /^extended-properties$/)) {
    const xml = await office.readXml(key);
    removeAll(xml, ({ name }) => APP.includes(name));
    office.write(key, xml);
  }
  for (const key of targetsOf(office, /^custom-properties$/)) {
    const xml = await office.readXml(key);
    removeAll(
      xml,
      (node) =>
        node.name === "property" &&
        !LABEL.test(readAttribute(node, "name") ?? ""),
    );
    if (findAll(xml, "property").length) office.write(key, xml);
    else
      office.unlink(
        ({ target, type }) => target === key && type === "custom-properties",
      );
  }
  office.unlink(({ type }, from) => !from && type === "thumbnail");
  office.unlink(({ type }) => CHANGES_INFO.test(type));
  if (office.unlink(isTemplate).length)
    for (const key of office
      .parts()
      .filter((one) => one === "word/settings.xml")) {
      const xml = await office.readXml(key);
      removeAll(xml, ({ name }) => name === "attachedTemplate");
      office.write(key, xml);
    }
  if (office.kind === "excel" && !office.binary) {
    const xml = await office.readXml(office.main);
    removeAll(
      xml,
      (node) =>
        node.name === "absPath" ||
        (node.name === "AlternateContent" &&
          findAll(node, "absPath").length > 0),
    );
    // Who set a password for changes. Excel wants a name there, so it gets a neutral one.
    for (const node of findAll(xml, "fileSharing"))
      changeAttribute(node, "userName", "Author");
    office.write(office.main, xml);
  }
};

/** Takes out the numbers with which Word notes in which session a text was written. */
const dropSessions = (text: string): string =>
  text.replace(/ w:rsid\w*="[\da-fA-F]*"/g, "");

/** Takes comments out of a file. */
const cleanComments = async (office: Office) => {
  /** Lists the ids that a part uses for links that are about to go. */
  const goneFrom = new Map<string, Set<string>>();
  // Excel draws notes as shapes, in a drawing that may hold buttons too.
  const drawings = targetsOf(office, /^vmlDrawing$/);
  const empty = new Set<string>();
  for (const key of drawings) {
    const xml = await office.readXml(key).catch(() => undefined);
    if (!xml) continue;
    const removed = removeAll(
      xml,
      (node) =>
        node.name === "shape" &&
        findAll(node, "ClientData").some(
          (data) => readAttribute(data, "ObjectType") === "Note",
        ),
    );
    if (!removed) continue;
    if (findAll(xml, "shape").length) office.write(key, xml);
    else empty.add(key);
  }
  office.unlink((relation, from) => {
    const gone =
      COMMENTS.test(relation.type) ||
      (relation.type === "vmlDrawing" && empty.has(relation.target));
    if (gone)
      goneFrom.set(from, (goneFrom.get(from) ?? new Set()).add(relation.id));
    return gone;
  });
  for (const [from, ids] of goneFrom) {
    if (office.kind === "word" || !from.endsWith(".xml")) continue;
    // Sheets can be huge, so only the end with the links is read as elements.
    if (office.kind === "excel") {
      if (!empty.size) continue;
      const text = await (await office.read(from)).text();
      office.write(
        from,
        new Blob([
          text.replace(/<(?:\w+:)?legacyDrawing\s[^>]*\/>/g, (tag) =>
            ids.has(
              readAttribute(parseXml(tag).children[0] as XmlNode, "r:id") ?? "",
            )
              ? ""
              : tag,
          ),
        ]),
      );
      continue;
    }
    const xml = await office.readXml(from);
    /** Whether an element leads to a comment that is gone. */
    const leadsNowhere = (node: XmlNode) =>
      node.name === "commentRel" && ids.has(readAttribute(node, "r:id") ?? "");
    if (
      removeAll(
        xml,
        (node) =>
          node.name === "ext" && findAll(node, "commentRel").some(leadsNowhere),
      )
    ) {
      removeAll(
        xml,
        (node) => node.name === "extLst" && !findAll(node, "ext").length,
      );
      office.write(from, xml);
    }
  }
};

/** Goes through the texts of a Word file. */
const cleanStories = async (office: Office, options: CleanOptions) => {
  for (const key of office.parts().filter((one) => STORIES.test(one))) {
    const xml = parseXml(dropSessions(await (await office.read(key)).text()));
    if (options.comments === "remove") {
      removeAll(xml, ({ name }) => /^comment(RangeStart|RangeEnd)$/.test(name));
      // The sign of a comment stands in a run of its own.
      removeAll(
        xml,
        (node) =>
          node.name === "r" &&
          node.children.some(
            (child) =>
              typeof child !== "string" && child.name === "commentReference",
          ) &&
          node.children.every(
            (child) =>
              typeof child === "string" ||
              ["rPr", "commentReference"].includes(child.name),
          ),
      );
      removeAll(xml, ({ name }) => name === "commentReference");
    }
    if (options.changes === "accept") acceptChanges(xml);
    const isCommentPart = /^word\/comments/.test(key);
    walkXml(xml, (node) => {
      const isComment = isCommentPart && node.name === "comment";
      const nameless = isComment
        ? options.comments === "nameless"
        : isChange(node) && options.changes === "nameless";
      if (!nameless) return;
      changeAttribute(node, "w:author", "Author");
      changeAttribute(node, "w:initials", "A");
      changeAttribute(node, "w:date", undefined);
      changeAttribute(node, "w16du:dateUtc", undefined);
    });
    office.write(key, xml);
  }
  // Newer versions of Word note the time of each comment once more, in world time.
  if (options.comments === "nameless")
    for (const key of targetsOf(office, /^commentsExtensible$/)) {
      const xml = await office.readXml(key);
      walkXml(xml, (node) =>
        changeAttribute(node, "w16cex:dateUtc", undefined),
      );
      office.write(key, xml);
    }
  if (office.parts().includes("word/settings.xml")) {
    const xml = await office.readXml("word/settings.xml");
    removeAll(xml, ({ name }) => name === "rsids");
    office.write("word/settings.xml", xml);
  }
  // This list holds names and accounts, and only helps while the names are still there.
  const people = [options.comments, options.changes];
  if (!people.includes("keep")) office.unlink(({ type }) => type === "people");
};

/** Takes camera details out of pictures. */
const cleanPictures = async (office: Office) => {
  for (const key of office.parts().filter((one) => PICTURE.test(one)))
    try {
      const { data, removed } = removeMetadata(
        new Uint8Array(await (await office.read(key)).arrayBuffer()),
      );
      if (removed.length) office.write(key, new Blob([data]));
    } catch {
      // Damaged or unusual pictures are left alone.
    }
};

/** Saves a copy of an Office file without what it tells about people. */
export const cleanOffice = async (
  file: File,
  options: CleanOptions,
): Promise<MadeFile> => {
  const office = await openOffice(file);
  await cleanDetails(office);
  // Only Word comments can lose their names, so elsewhere the whole comment goes.
  if (
    options.comments === "remove" ||
    (options.comments === "nameless" && office.kind !== "word")
  )
    await cleanComments(office);
  if (office.kind === "word") await cleanStories(office, options);
  if (options.notes) office.unlink(({ type }) => type === "notesSlide");
  if (options.pictures) await cleanPictures(office);
  const [stem, ending] = splitName(file.name);
  return office.save(`${stem}-clean${ending}`);
};

/** Looks into several files. */
export const inspectOffices = async (
  { files }: { files: readonly File[] },
  report?: Report,
): Promise<{ reports: OfficeReport[]; failed: Failure[] }> => {
  const reports: OfficeReport[] = [];
  const failed: Failure[] = [];
  for (const [index, file] of files.entries()) {
    try {
      const found = await inspectOffice(file);
      if (found.kind === "open")
        failed.push({
          name: file.name,
          reason:
            "Files from LibreOffice can't be cleaned here. Save it as .docx, .xlsx or .pptx first.",
        });
      else reports.push(found);
    } catch (problem) {
      failed.push({ name: file.name, reason: explainProblem(problem) });
    }
    report?.(index + 1, files.length);
  }
  return { reports, failed };
};

/** Cleans several files. */
export const cleanOffices = async (
  { files, options }: { files: readonly File[]; options: CleanOptions },
  report?: Report,
): Promise<{ made: MadeFile[]; failed: Failure[] }> => {
  const made: MadeFile[] = [];
  const failed: Failure[] = [];
  for (const [index, file] of files.entries()) {
    try {
      made.push(await cleanOffice(file, options));
    } catch (problem) {
      failed.push({ name: file.name, reason: explainProblem(problem) });
    }
    report?.(index + 1, files.length);
  }
  return { made, failed };
};
