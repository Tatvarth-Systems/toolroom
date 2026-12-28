import {
  BlobReader,
  BlobWriter,
  ZipWriter,
  type FileEntry,
} from "@zip.js/zip.js";

import { Problem } from "./problems";
import type { MadeFile, Report } from "./types";
import {
  changeAttribute,
  encodeXml,
  findAll,
  parseXml,
  readAttribute,
  removeAll,
  writeXml,
  type XmlNode,
} from "./xml";
import { byteReport, openZip } from "./zip-read";

export type OfficeKind = "word" | "powerpoint" | "excel" | "open";

/** A link from one part of an Office file to another part, or to something outside. */
export type Relation = {
  id: string;
  /** Last piece of the type, e.g. "image" or "comments". */
  type: string;
  /** Key of the part it leads to; for something outside, its address as written. */
  target: string;
  outside: boolean;
};

/** An open Office file. Parts are found by their key, the lower-case path. Changes take effect in `save`. */
export type Office = {
  kind: OfficeKind;
  /** Key of the part that everything starts from, such as the document or the workbook. */
  main: string;
  /** Whether the file carries a digital signature, which any change makes invalid. */
  signed: boolean;
  /** Whether Excel saved it in its binary format, in which sheets aren't XML. */
  binary: boolean;
  /** Keys of all parts that are still in use. */
  parts: () => string[];
  /** Bytes that a part takes in the file now, before any change. */
  packedSize: (key: string) => number;
  read: (key: string) => Promise<Blob>;
  /** Reads a part as XML. Change the result and hand it to `write`. */
  readXml: (key: string) => Promise<XmlNode>;
  write: (key: string, data: XmlNode | Blob) => void;
  relations: (key: string) => readonly Relation[];
  /** Takes out links. Parts that nothing leads to any more are left out of the saved file. */
  unlink: (fits: (relation: Relation, from: string) => boolean) => Relation[];
  /** Gives a picture other content in another format, under a new name with this ending. */
  replace: (key: string, data: Blob, ending: string) => void;
  save: (
    name: string,
    /** `quick` packs with what the browser has built in, for many small files on the page itself. */
    options?: { squeeze?: boolean; quick?: boolean },
    report?: Report,
  ) => Promise<MadeFile>;
};

const OLE = [0xd0, 0xcf, 0x11, 0xe0];
const TYPES = "[content_types].xml";

/** MIME types by ending, for the saved file. */
const MIME: Record<string, string> = {
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

/** Endings of parts that are packed already. */
const PACKED =
  /\.(jpe?g|png|gif|webp|mp4|m4v|m4a|mov|wmv|wma|avi|mp3|docx|xlsx|pptx|wdp|zip)$/;

/** Gives a path the form that serves as a key. */
const toKey = (path: string): string =>
  path.replace(/\\/g, "/").replace(/^\/+/, "").toLowerCase();

/** Gives the path of the file that holds the links of a part. */
const relationsKey = (key: string): string =>
  key.replace(/([^/]*)$/, "_rels/$1.rels");

/** Follows a target as written in a part, such as "../media/image1.png". */
const follow = (from: string, target: string): string => {
  let written = target.split("#")[0];
  try {
    written = decodeURIComponent(written);
  } catch {
    // Not encoded, so it is meant as it stands.
  }
  written = written.replace(/\\/g, "/");
  const path = written.startsWith("/") ? [] : from.split("/").slice(0, -1);
  for (const piece of written.split("/"))
    if (piece === "..") path.pop();
    else if (piece && piece !== ".") path.push(piece);
  return toKey(path.join("/"));
};

/** Reads bytes as text in the encoding that their first bytes show. */
const toText = async (data: Blob): Promise<string> => {
  const [first, second] = new Uint8Array(await data.slice(0, 2).arrayBuffer());
  if (first === 0xff && second === 0xfe)
    return new TextDecoder("utf-16le").decode(await data.arrayBuffer());
  if (first === 0xfe && second === 0xff)
    return new TextDecoder("utf-16be").decode(await data.arrayBuffer());
  return data.text();
};

/** Tells an Office file that needs a password from one in the format before 2007. */
const explainOle = async (file: Blob): Promise<Problem> => {
  // The names in it are UTF-16, and the list of names can lie anywhere.
  const name = "EncryptedPackage";
  const text = new TextDecoder("latin1").decode(await file.arrayBuffer());
  return new Problem(
    text.includes([...name].join("\0"))
      ? "This file needs a password to open. Open it in Office with the password, save it without one, and try again."
      : "This file has the format from before 2007 (.doc, .xls or .ppt). Save it as .docx, .xlsx or .pptx in Office, LibreOffice or Google Docs first.",
  );
};

const NO_OFFICE =
  "This isn't a Word, Excel or PowerPoint file that can be read here.";

/** Tells the program from the type of the main part. */
const kindOf = (type: string): OfficeKind | undefined => {
  if (/word/i.test(type)) return "word";
  if (/presentation|powerpoint|slideshow/i.test(type)) return "powerpoint";
  return /sheet|excel/i.test(type) ? "excel" : undefined;
};

/** Opens a Word, Excel or PowerPoint file, or one from LibreOffice, whose pictures can be read. */
export const openOffice = async (file: Blob): Promise<Office> => {
  const start = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  if (OLE.every((byte, index) => start[index] === byte))
    throw await explainOle(file);
  if (start[0] !== 0x50 || start[1] !== 0x4b) throw new Problem(NO_OFFICE);

  const entries = new Map<string, FileEntry>();
  for (const { raw } of (await openZip({ file })).items)
    if (!raw.directory) entries.set(toKey(raw.filename), raw);
  const changed = new Map<string, Blob>();
  const names = new Map([...entries].map(([key, raw]) => [key, raw.filename]));

  /** Reads a part as it is now. */
  const read = async (key: string): Promise<Blob> => {
    const ready = changed.get(key);
    if (ready) return ready;
    const raw = entries.get(key);
    if (!raw)
      throw new Problem("A part of this file is missing. Get a fresh copy.");
    return raw.getData(new BlobWriter(), { checkCrc32: true });
  };
  /** Reads a part as XML. */
  const readXml = async (key: string) =>
    parseXml(await toText(await read(key)));
  /** Changes a part. */
  const write = (key: string, data: XmlNode | Blob) => {
    changed.set(
      key,
      data instanceof Blob
        ? data
        : new Blob([
            writeXml(data)
              .replace(/^\ufeff/, "")
              .replace(/^(<\?xml[^>]*encoding=["'])utf-16[^"']*/i, "$1UTF-8"),
          ]),
    );
  };

  if (!entries.has(TYPES)) {
    const open =
      entries.has("mimetype") && (await toText(await read("mimetype")));
    if (!open || !/opendocument/.test(open)) throw new Problem(NO_OFFICE);
  }
  const types = entries.has(TYPES) ? await readXml(TYPES) : undefined;

  const relationFiles = new Map<string, XmlNode>();
  const links = new Map<string, Relation[]>();
  for (const key of entries.keys()) {
    if (!key.endsWith(".rels")) continue;
    const from = key.replace(/_rels\/([^/]*)\.rels$/, "$1");
    const xml = await readXml(key);
    relationFiles.set(from, xml);
    links.set(
      from,
      findAll(xml, "Relationship").map((node) => {
        const outside = readAttribute(node, "TargetMode") === "External";
        const target = readAttribute(node, "Target") ?? "";
        return {
          id: readAttribute(node, "Id") ?? "",
          type: (readAttribute(node, "Type") ?? "").split("/").pop()!,
          target: outside ? target : follow(from, target),
          outside,
        };
      }),
    );
  }
  /** Lists the links of a part. */
  const relations = (key: string) => links.get(key) ?? [];

  /** Finds all parts that can be reached from the start of the file. */
  const reach = (): Set<string> => {
    const found = new Set<string>([""]);
    for (const key of found)
      for (const { outside, target } of relations(key))
        if (!outside && names.has(target)) found.add(target);
    return found;
  };
  const reachedAtFirst = reach();
  /** Lists what is saved: everything but parts that lost their last link. */
  const kept = (): string[] => {
    const reached = reach();
    return [...names.keys()].filter((key) => {
      const owner = key.endsWith(".rels")
        ? key.replace(/_rels\/([^/]*)\.rels$/, "$1")
        : key;
      return reached.has(owner) || !reachedAtFirst.has(owner);
    });
  };

  const main =
    relations("").find(({ type }) => type === "officeDocument")?.target ?? "";
  /** Finds the type of a part. */
  const typeOf = (key: string): string => {
    if (!types) return "";
    const own = findAll(types, "Override").find(
      (node) => toKey(readAttribute(node, "PartName") ?? "") === key,
    );
    const shared = findAll(types, "Default").find(
      (node) =>
        readAttribute(node, "Extension")?.toLowerCase() ===
        key.split(".").pop(),
    );
    const found = own ?? shared;
    return (found && readAttribute(found, "ContentType")) ?? "";
  };
  const mainType = typeOf(main);
  const kind = types ? kindOf(mainType) : "open";
  if (!kind || (types && !entries.has(main))) throw new Problem(NO_OFFICE);

  /** Takes out links that fit. */
  const unlink: Office["unlink"] = (fits) => {
    const removed: Relation[] = [];
    for (const [from, list] of links) {
      const gone = list.filter((relation) => fits(relation, from));
      if (!gone.length) continue;
      removed.push(...gone);
      const ids = new Set(gone.map(({ id }) => id));
      links.set(
        from,
        list.filter((relation) => !gone.includes(relation)),
      );
      const xml = relationFiles.get(from)!;
      removeAll(
        xml,
        (node) =>
          node.name === "Relationship" &&
          ids.has(readAttribute(node, "Id") ?? ""),
      );
      write(relationsKey(from), xml);
    }
    return removed;
  };

  /** Puts a picture under a new name and leads all links there. */
  const replace: Office["replace"] = (key, data, ending) => {
    const old = names.get(key)!;
    const stem = old.replace(/\.[^./]*$/, "");
    let name = `${stem}.${ending}`;
    for (let number = 2; names.has(toKey(name)); number += 1)
      name = `${stem}-${number}.${ending}`;
    const next = toKey(name);
    names.set(next, name);
    names.delete(key);
    changed.set(next, data);
    if (types && !typeOf(next)) {
      const type = ending === "jpg" ? "image/jpeg" : `image/${ending}`;
      const list = findAll(types, "Types")[0];
      const prefix = /^<([^\s:>]+:)?/.exec(list.open)?.[1] ?? "";
      list.children.unshift(
        `<${prefix}Default Extension="${encodeXml(ending)}" ContentType="${type}"/>`,
      );
      write(TYPES, types);
    }
    for (const [from, list] of links) {
      const ids = new Set(
        list
          .filter(({ outside, target }) => !outside && target === key)
          .map(({ id }) => id),
      );
      if (!ids.size) continue;
      links.set(
        from,
        list.map((one) => (ids.has(one.id) ? { ...one, target: next } : one)),
      );
      const xml = relationFiles.get(from)!;
      for (const node of findAll(xml, "Relationship"))
        if (ids.has(readAttribute(node, "Id") ?? ""))
          changeAttribute(node, "Target", encodeURI(`/${name}`));
      write(relationsKey(from), xml);
    }
  };

  /** Saves the file. Parts without a change are copied as they are. */
  const save: Office["save"] = async (
    name,
    { squeeze = false, quick = false } = {},
    report,
  ) => {
    unlink(({ type }) => type === "origin");
    const keys = kept().filter((key) => !key.startsWith("_xmlsignatures/"));
    const present = new Set(keys);
    if (types) {
      const gone = removeAll(types, (node) => {
        if (node.name !== "Override") return false;
        const key = toKey(readAttribute(node, "PartName") ?? "");
        return !present.has(key) && (names.has(key) || entries.has(key));
      });
      if (gone) write(TYPES, types);
    }
    // Office expects the list of types at the start.
    keys.sort((a, b) => Number(b === TYPES) - Number(a === TYPES));
    const progress = byteReport(
      keys.reduce(
        (sum, key) => sum + (entries.get(key)?.compressedSize ?? 0),
        0,
      ),
      report,
    );
    const ending = name.split(".").pop()!.toLowerCase();
    const writer = new ZipWriter(
      new BlobWriter(MIME[ending] ?? "application/octet-stream"),
      // Sizes stand before each part, as Office writes them itself.
      { extendedTimestamp: false, dataDescriptor: false },
    );
    for (const key of keys) {
      const raw = entries.get(key);
      const fresh = changed.get(key);
      if (raw && !fresh && !(squeeze && /\.(xml|rels|vml)$/.test(key)))
        await writer.add(
          names.get(key)!,
          new BlobReader(
            await raw.getData(new BlobWriter(), { passThrough: "compressed" }),
          ),
          {
            entry: raw,
            passThrough: "compressed",
            crc32: raw.crc32 ?? 0,
            dataDescriptor: false,
          },
        );
      else
        await writer.add(
          names.get(key)!,
          new BlobReader(fresh ?? (await read(key))),
          {
            level: PACKED.test(key) ? 0 : quick ? 6 : 9,
            // Office itself writes this date for every part, so nothing can be learned from it.
            lastModDate: raw?.lastModDate ?? new Date(1980, 0, 1),
          },
        );
      progress.add(raw?.compressedSize ?? 0);
      progress.during(0);
    }
    return { name, data: await writer.close() };
  };

  return {
    kind,
    main,
    signed: [...entries.keys()].some((key) =>
      key.startsWith("_xmlsignatures/"),
    ),
    binary: /binary/i.test(mainType),
    parts: kept,
    packedSize: (key) => entries.get(key)?.compressedSize ?? 0,
    read,
    readXml,
    write,
    relations,
    unlink,
    replace,
    save,
  };
};
