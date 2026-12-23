import { BlobWriter, TextWriter, type FileEntry } from "@zip.js/zip.js";

import { formatBytes, formatCount } from "@/tools/data/_table/format";
import { toBase64 } from "@/tools/developer/_kit/bytes";
import { openDocument } from "@/tools/pdf/_kit/document";
import { showDate } from "@/tools/pdf/_kit/pdf-date";
import { readArchiveClaim, readPacket } from "@/tools/pdf/_kit/xmp";
import { readProperties } from "@/tools/pdf/pdf-metadata-editor/logic";

import { amountOf } from "../_kit/amount";
import { inspectEntries } from "../_kit/inspect";
import { openOffice } from "../_kit/office";
import type { Entry } from "../_kit/types";
import { findAll, parseXml, readAttribute, textOf, walkXml } from "../_kit/xml";
import { openZip } from "../_kit/zip-read";
import { inspectOffice } from "../office-metadata-remover/clean";
import {
  distinct,
  fact,
  momentText,
  section,
  type Found,
  type Note,
} from "./logic";

const LOCKED_PDF: Found = {
  notes: [
    {
      kind: "locked",
      title: "Needs a password",
      detail:
        "Its details can only be read after the password was taken off, for example with Unlock PDF.",
    },
  ],
  next: [
    {
      slug: "unlock-pdf",
      name: "Unlock PDF",
      reason: "saves a copy without the password, if you know it",
    },
  ],
};

/** Reads the properties of a PDF. */
export const readPdf = async (file: Blob): Promise<Found> => {
  const document = await openDocument({ file }).catch((problem: unknown) => {
    if (/password|encrypt/i.test(String(problem))) return undefined;
    throw problem;
  });
  if (!document) return LOCKED_PDF;
  const about = readProperties(document);
  const [first] = document.getPages();
  /** Writes a length in points as millimeters. */
  const mm = (points: number) => Math.round((points * 25.4) / 72);
  return {
    notes: about.author
      ? [{ kind: "people", title: "Names", detail: about.author }]
      : [],
    sections: section("Document", [
      ...fact("Title", about.title),
      ...fact("Author", about.author),
      ...fact("Subject", about.subject),
      ...fact("Keywords", about.keywords),
      ...fact("Created", about.created && showDate(about.created)),
      ...fact("Last changed", about.modified && showDate(about.modified)),
      ...fact("Written with", about.creator),
      ...fact("PDF made by", about.producer),
      ...fact("Pages", formatCount(document.getPageCount())),
      ...fact(
        "First page",
        first && `${mm(first.getWidth())} × ${mm(first.getHeight())} mm`,
      ),
      ...fact("Archive standard", readArchiveClaim(readPacket(document))),
    ]),
    next: [
      {
        slug: "pdf-inspector",
        name: "PDF Inspector",
        reason: "goes on with fonts, limits, links and attached files",
      },
      {
        slug: "pdf-metadata-editor",
        name: "PDF Metadata Editor",
        reason: "changes or removes these details",
      },
    ],
  };
};

/** Counts that Office stores, with their names on the page. */
const COUNTS: Readonly<Record<string, string>> = {
  Pages: "Pages",
  Words: "Words",
  Characters: "Characters",
  Paragraphs: "Paragraphs",
  Slides: "Slides",
};

/** Attributes in which LibreOffice stores its counts. */
const OPEN_COUNTS: readonly [attribute: string, label: string][] = [
  ["meta:page-count", "Pages"],
  ["meta:word-count", "Words"],
  ["meta:character-count", "Characters"],
  ["meta:table-count", "Tables"],
  ["meta:image-count", "Pictures"],
];

/** What LibreOffice writes about a document. */
const OPEN_FACTS: Readonly<Record<string, string>> = {
  title: "Title",
  subject: "Subject",
  description: "Remarks",
  keyword: "Keywords",
  "initial-creator": "Author",
  creator: "Last changed by",
  "creation-date": "Created",
  date: "Last changed",
  "print-date": "Last printed",
  "printed-by": "Printed by",
  "editing-cycles": "Times saved",
  generator: "Program",
};

/** Reads what LibreOffice and others store in meta.xml. */
const readOpenDocument = async (file: Blob): Promise<Found> => {
  const office = await openOffice(file);
  const facts: ReturnType<typeof fact> = [];
  if (office.parts().includes("meta.xml"))
    walkXml(await office.readXml("meta.xml"), (node) => {
      const label = OPEN_FACTS[node.name];
      const value = textOf(node).trim();
      if (label)
        facts.push(
          ...fact(
            label,
            /^\d{4}-\d\d-\d\dT/.test(value)
              ? momentText(Date.parse(value))
              : value,
          ),
        );
      if (node.name === "document-statistic")
        for (const [attribute, name] of OPEN_COUNTS)
          facts.push(...fact(name, readAttribute(node, attribute)));
    });
  const names = distinct(
    facts
      .filter(({ label }) =>
        /^(Author|Last changed by|Printed by)$/.test(label),
      )
      .map(({ value }) => value),
  );
  return {
    sections: section("Document", facts),
    notes: names.length
      ? [{ kind: "people", title: "Names", detail: names.join(", ") }]
      : [],
  };
};

/** Reads the properties of a Word, Excel or PowerPoint file and what is hidden in it. */
export const readOffice = async (file: File): Promise<Found> => {
  const report = await inspectOffice(file);
  if (report.kind === "open") return readOpenDocument(file);
  const office = await openOffice(file);
  const app = office
    .relations("")
    .find(({ type }) => type === "extended-properties")?.target;
  const program: ReturnType<typeof fact> = [];
  const counts: ReturnType<typeof fact> = [];
  if (app && office.parts().includes(app))
    walkXml(await office.readXml(app), (node) => {
      const value = textOf(node).trim();
      if (node.name === "Application" || node.name === "AppVersion")
        program.push(...fact("Program", value));
      if (COUNTS[node.name] && Number(value))
        counts.push(...fact(COUNTS[node.name], formatCount(Number(value))));
    });
  /** Finds a property by its label. */
  const read = (label: string) =>
    report.details.find((one) => one.label === label)?.value;
  const names = distinct([
    read("Author"),
    read("Last changed by"),
    read("Manager"),
    ...report.comments.people,
    ...report.changes.people,
  ]);
  const notes: Note[] = [];
  if (names.length)
    notes.push({ kind: "people", title: "Names", detail: names.join(", ") });
  const hidden = [
    report.changes.count && amountOf(report.changes.count, "tracked change"),
    report.comments.count && amountOf(report.comments.count, "comment"),
    report.notes && `speaker notes on ${amountOf(report.notes, "slide")}`,
    report.hidden.length &&
      amountOf(
        report.hidden.length,
        report.kind === "excel" ? "hidden sheet" : "hidden slide",
      ),
    report.hiddenText && "hidden text",
    report.pictures.withPlace &&
      `${amountOf(report.pictures.withPlace, "photo")} with a place`,
  ].filter(Boolean);
  if (hidden.length)
    notes.push({
      kind: "hidden",
      title: "Easy to overlook",
      detail: hidden.join(", "),
    });
  return {
    notes,
    sections: section("Document", [
      ...report.details.flatMap(({ label, value }) => fact(label, value)),
      ...fact("Program", program.map(({ value }) => value).join(" ")),
      ...counts,
      ...fact("Signature", report.signed ? "Digitally signed" : ""),
    ]),
    next: [
      {
        slug: "office-metadata-remover",
        name: "Office Metadata Remover",
        reason: "saves a copy without names, comments and changes",
      },
    ],
  };
};

/** Reads an e-book: its title, people and cover. */
export const readBook = async (file: Blob): Promise<Found> => {
  const { items } = await openZip({ file });
  /** Finds a file of the book. */
  const find = (path: string) =>
    items.find(({ raw }) => !raw.directory && raw.filename === path)?.raw as
      FileEntry | undefined;
  const container = await find("META-INF/container.xml")?.getData(
    new TextWriter(),
  );
  const root = container && findAll(parseXml(container), "rootfile")[0];
  const path = (root && readAttribute(root, "full-path")) || "";
  const text = await find(path)?.getData(new TextWriter());
  if (!text) return {};
  const book = parseXml(text);
  /** Lists the texts of an entry. */
  const texts = (name: string) =>
    distinct(findAll(book, name).map(textOf)).join(", ");
  const metas = findAll(book, "meta");
  /** Finds an entry that is written as a name and a content. */
  const named = (name: string) =>
    metas
      .filter((node) => readAttribute(node, "name") === name)
      .map((node) => readAttribute(node, "content"))[0];
  const pictures = findAll(book, "item").filter((node) =>
    /^image\/(jpeg|png|gif|webp)$/.test(
      readAttribute(node, "media-type") ?? "",
    ),
  );
  const cover =
    pictures.find((node) =>
      /\bcover-image\b/.test(readAttribute(node, "properties") ?? ""),
    ) ?? pictures.find((node) => readAttribute(node, "id") === named("cover"));
  const href = cover && decodeURIComponent(readAttribute(cover, "href") ?? "");
  const data =
    href &&
    (await find(path.replace(/[^/]*$/, "") + href)?.getData(new BlobWriter()));
  return {
    cover:
      data && data.size < 8_000_000
        ? `data:${readAttribute(cover!, "media-type")};base64,${toBase64(new Uint8Array(await data.arrayBuffer()))}`
        : undefined,
    sections: section("Book", [
      ...fact("Title", texts("title")),
      ...fact("Author", texts("creator")),
      ...fact("Contributors", texts("contributor")),
      ...fact("Publisher", texts("publisher")),
      ...fact("Date", texts("date")),
      ...fact("Language", texts("language")),
      ...fact("Series", named("calibre:series")),
      ...fact("Subjects", texts("subject")),
      ...fact("Identifier", texts("identifier")),
      ...fact("Rights", texts("rights")),
    ]),
  };
};

/** Sums up what is in an archive. */
export const describeArchive = (
  entries: readonly Entry[],
  {
    kind,
    comment,
    slug,
    name,
  }: { kind: string; comment: string; slug: string; name: string },
): Found => {
  const { files, size, locked, programs } = inspectEntries(entries);
  const dates = entries.flatMap(({ modified }) => (modified ? [modified] : []));
  /** Finds the first or last date; there can be too many for the arguments of a function. */
  const pick = (better: (a: number, b: number) => number) =>
    dates.length ? momentText(dates.reduce((a, b) => better(a, b))) : "";
  const notes: Note[] = [];
  if (locked)
    notes.push({
      kind: "locked",
      title: "Needs a password",
      detail: "The files in it are encrypted. Their names can be seen.",
    });
  if (programs.length)
    notes.push({
      kind: "hidden",
      title: "Programs in it",
      detail: distinct(programs.slice(0, 5)).join(", "),
    });
  return {
    notes,
    sections: section("Archive", [
      ...fact("Kind", kind),
      ...fact("Files", formatCount(files)),
      ...fact("Size when unpacked", formatBytes(size)),
      ...fact("Oldest file", pick(Math.min)),
      ...fact("Newest file", pick(Math.max)),
      ...fact("Comment", comment),
    ]),
    next: [{ slug, name, reason: "shows the files in it and takes them out" }],
  };
};
