import { formatBytes, formatCount } from "@/tools/data/_table/format";
import { readExif } from "@/tools/security/_kit/exif";
import type { FindingKind } from "@/tools/security/_kit/image-report";
import { inspectFile } from "@/tools/security/file-type-checker/logic";
import { groupFields } from "@/tools/security/image-metadata-viewer/logic";

import { amountOf } from "../_kit/amount";
import { explainProblem } from "../_kit/problems";
import type { Report } from "../_kit/types";
import { isTnef } from "../_mail/read-tnef";
import { readImageSize } from "./image-size";
import {
  fact,
  momentText,
  section,
  type Details,
  type Found,
  type Next,
  type Note,
  type NoteKind,
} from "./logic";

/** Files up to this size are read into memory where a format needs that. */
const LARGEST = 500_000_000;
/** Camera RAW files keep their details near the start. */
const RAW_HEAD = 1024 * 1024;
/** Texts up to this size are counted. */
const LARGEST_TEXT = 50_000_000;

const MEDIA =
  /^(mp3|m4a|m4b|aac|flac|ogg|oga|opus|spx|wav|aiff?|aifc|wma|ape|wv|mpc|dsf|dff|mp4|m4v|mov|3gp|3g2|mkv|mka|webm|avi|wmv|asf|ogv)$/;
const ARCHIVE =
  /^(RAR archive|7-Zip archive|Gzip archive|Windows cabinet archive|Disc image|Linux package|macOS installer)$/;

/** Which findings of the photo reader are shown first, and as what. */
const PHOTO_NOTES: Partial<Record<FindingKind, NoteKind>> = {
  location: "place",
  people: "people",
  time: "time",
  device: "device",
  text: "text",
  ai: "text",
  extra: "hidden",
};

const PHOTO_NEXT: Next[] = [
  {
    slug: "image-metadata-remover",
    name: "Image Metadata Remover",
    reason: "saves a copy without these details",
  },
];

/** Writes the size of a picture. */
const pixelFacts = (bytes: Uint8Array) => {
  const size = readImageSize(bytes);
  const millions = size ? (size.width * size.height) / 1_000_000 : 0;
  return size
    ? [
        ...fact("Size", `${size.width} × ${size.height} pixels`),
        ...fact("Megapixels", millions >= 0.1 ? millions.toFixed(1) : ""),
      ]
    : [];
};

/** Reads a photo with everything stored beside it. */
const readPhoto = async (file: Blob): Promise<Found> => {
  const { readReport } = await import("@/tools/security/_kit/image-report");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { findings, fields, location } = await readReport(bytes);
  return {
    place: location,
    notes: findings.flatMap(({ kind, title, detail }): Note[] => {
      const shown = PHOTO_NOTES[kind];
      return shown ? [{ kind: shown, title, detail }] : [];
    }),
    sections: [
      ...section("Picture", pixelFacts(bytes)),
      ...groupFields(fields).map(({ name, items }) => ({
        title: name,
        facts: items,
      })),
    ],
    next: fields.length ? PHOTO_NEXT : [],
  };
};

/** Reads a TIFF or a RAW photo of a camera. */
const readRaw = async (file: Blob): Promise<Found> => {
  const { fields, values, location } = readExif(
    new Uint8Array(await file.slice(0, RAW_HEAD).arrayBuffer()),
  );
  const place =
    location &&
    `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`;
  return {
    place: location,
    notes: place
      ? [{ kind: "place", title: "Where it was taken", detail: place }]
      : values.Taken
        ? [{ kind: "time", title: "When it was taken", detail: values.Taken }]
        : [],
    sections: groupFields(fields).map(({ name, items }) => ({
      title: name,
      facts: items,
    })),
  };
};

/** Reads the encoding and the length of a text. */
const readText = async (file: Blob): Promise<Found> => {
  if (file.size > LARGEST_TEXT) return {};
  const bytes = new Uint8Array(await file.arrayBuffer());
  const marked = bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf;
  let text = "";
  let encoding = marked ? "UTF-8 with a mark at the start" : "UTF-8";
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    if (!bytes.some((byte) => byte > 127))
      encoding = "Plain English letters (ASCII)";
  } catch {
    text = new TextDecoder("windows-1252").decode(bytes);
    encoding = "An older one, such as Windows-1252";
  }
  const windows = text.split("\r\n").length - 1;
  const breaks = text.split("\n").length - 1;
  const endings =
    breaks === 0
      ? ""
      : windows === breaks
        ? "Windows (CRLF)"
        : windows
          ? "Mixed"
          : "Unix and Mac (LF)";
  return {
    sections: section("Text", [
      ...fact("Encoding", encoding),
      ...fact(
        "Lines",
        formatCount(breaks + (/\n$/.test(text) || !text ? 0 : 1)),
      ),
      ...fact("Words", formatCount(text.match(/\S+/g)?.length ?? 0)),
      ...fact("Line endings", endings),
    ]),
  };
};

/** Lists what is in an archive. */
const readArchive = async (file: File, isZip: boolean): Promise<Found> => {
  const { describeArchive } = await import("./read-documents");
  if (isZip) {
    const { listZip } = await import("../_kit/zip-read");
    const { entries, comment } = await listZip({ file });
    return describeArchive(entries, {
      kind: "ZIP",
      comment,
      slug: "zip-extractor",
      name: "ZIP Extractor",
    });
  }
  const { listArchive } = await import("../_kit/archive-read");
  const { entries, comment, kind } = await listArchive({ files: [file] });
  return describeArchive(entries, {
    kind,
    comment,
    slug: "archive-extractor",
    name: "Archive Extractor",
  });
};

/** Emails have viewers of their own. */
const MAIL: Readonly<Record<string, Next & { type: string }>> = {
  eml: {
    type: "Email",
    slug: "eml-viewer",
    name: "EML Viewer",
    reason: "shows the email, its people and its attachments",
  },
  mbox: {
    type: "Mailbox",
    slug: "mbox-viewer",
    name: "MBOX Viewer",
    reason: "lists all emails in it",
  },
};

const WINMAIL: Next = {
  slug: "winmail-dat-opener",
  name: "Winmail.dat Opener",
  reason: "takes the real attachments out of it",
};

/** Picks the reader that fits the content. */
const readKind = async (
  file: File,
  type: string,
  ending: string,
): Promise<Found> => {
  if (type === "ZIP archive") return readArchive(file, true);
  if (ARCHIVE.test(type)) return readArchive(file, false);
  if (
    / (audio|video)$/i.test(type) ||
    (type === "Unknown" && MEDIA.test(ending))
  )
    return (await import("./read-media")).readMedia(file);
  if (type.startsWith("TIFF")) return readRaw(file);
  if (type === "Plain text") {
    const mail = MAIL[ending];
    if (!mail) return readText(file);
    const { type: name, ...next } = mail;
    return { type: name, next: [next] };
  }
  if (/^(Web page|SVG|Rich text|Script)/.test(type)) return readText(file);
  if (file.size > LARGEST) return {};
  if (type === "Unknown")
    return isTnef(new Uint8Array(await file.slice(0, 16).arrayBuffer()))
      ? { type: "Outlook package (winmail.dat)", next: [WINMAIL] }
      : {};
  if (/^(JPEG|PNG|WebP|HEIC|AVIF) image$/.test(type)) return readPhoto(file);
  if (/^(GIF|BMP) image$/.test(type))
    return {
      sections: section(
        "Picture",
        pixelFacts(new Uint8Array(await file.slice(0, 64).arrayBuffer())),
      ),
    };
  if (type === "PDF document")
    return (await import("./read-documents")).readPdf(file);
  if (/^(Word|Excel|PowerPoint|OpenDocument)/.test(type))
    return (await import("./read-documents")).readOffice(file);
  if (type.startsWith("E-book"))
    return (await import("./read-documents")).readBook(file);
  if (type.startsWith("Older Office"))
    return (await import("./read-old-office")).readOldOffice(file);
  return {};
};

/** Recognises e-books and LibreOffice files that some program packed anew, by the files in them. */
const typeOfPacked = (inside: readonly string[]) => {
  if (!inside.includes("mimetype")) return undefined;
  if (inside.includes("META-INF/container.xml"))
    return { type: "E-book (EPUB)", endings: ["epub"] };
  return inside.includes("meta.xml") && inside.includes("content.xml")
    ? {
        type: "OpenDocument file",
        endings: ["odt", "ods", "odp", "odg", "ott", "ots"],
      }
    : undefined;
};

/** Reads everything that a file says about itself. What can't be read is explained and never stops the rest. */
export const readDetails = async ({
  file,
}: {
  file: File;
}): Promise<Details> => {
  const known = await inspectFile({
    name: file.name,
    size: file.size,
    read: async (start, end) =>
      new Uint8Array(await file.slice(start, end).arrayBuffer()),
  });
  const packed = known.type === "ZIP archive" && typeOfPacked(known.inside);
  if (packed) {
    known.type = packed.type;
    known.endings = packed.endings;
  }
  let found: Found = {};
  const notes: Note[] = [];
  try {
    found = await readKind(file, known.type, known.ending);
  } catch (problem) {
    notes.push({
      kind: "locked",
      title: "Not all details could be read",
      detail: explainProblem(problem),
    });
  }
  const type =
    known.type === "Unknown" || known.type.startsWith("Older Office")
      ? (found.type ?? known.type)
      : known.type === "Plain text"
        ? (found.type ?? known.type)
        : known.type;
  const misnamed =
    known.endings.length > 0 &&
    known.ending !== "" &&
    !known.endings.includes(known.ending);
  if (misnamed)
    notes.push({
      kind: "hidden",
      title: `The name says .${known.ending}`,
      detail: `The content is something else: ${type}.`,
    });
  const next = [...(found.next ?? [])];
  if (misnamed || known.findings.length)
    next.push({
      slug: "file-type-checker",
      name: "File Type Checker",
      reason: "tells whether something about the file is suspicious",
    });
  if (type === "Unknown")
    next.push({
      slug: "hex-viewer",
      name: "Hex Viewer",
      reason: "shows the bytes, which often hold readable words",
    });
  return {
    name: file.name,
    type,
    notes: [...(found.notes ?? []), ...notes],
    place: found.place,
    cover: found.cover,
    next,
    sections: [
      ...section("File", [
        ...fact("Content", type),
        ...fact(
          "Size",
          file.size < 1024
            ? amountOf(file.size, "byte")
            : `${formatBytes(file.size)} (${amountOf(file.size, "byte")})`,
        ),
        ...fact("Last changed on this device", momentText(file.lastModified)),
      ]),
      ...(found.sections ?? []),
    ],
  };
};

/** Reads the details of many files, one after the other. */
export const listDetails = async (
  { files }: { files: readonly File[] },
  report?: Report,
): Promise<Details[]> => {
  const all: Details[] = [];
  for (const file of files) {
    const details = await readDetails({ file });
    // Covers would only fill the memory; the table has no pictures.
    all.push({ ...details, cover: undefined });
    report?.(all.length, files.length);
  }
  return all;
};
