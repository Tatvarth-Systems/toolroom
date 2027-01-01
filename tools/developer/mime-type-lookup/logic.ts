import { detectFileType } from "../_kit/file-type";
import { MIME_TYPES, type MimeEntry } from "./data";

/** Finds types by extension, MIME type or description; an exact extension comes first. */
export const findTypes = (query: string): readonly MimeEntry[] => {
  const text = query.trim().toLowerCase();
  if (!text) return MIME_TYPES;
  const extension = text.replace(/^.*\./, "");
  const words = text.split(/\s+/);
  /** Rates how well an entry fits; 0 leaves it out. */
  const score = ({ extensions, mime, name }: MimeEntry) =>
    extensions.includes(extension) || mime === text
      ? 3
      : extensions.some((item) => item.startsWith(extension))
        ? 2
        : words.every((word) => `${mime} ${name}`.toLowerCase().includes(word))
          ? 1
          : 0;
  return MIME_TYPES.map((entry) => ({ entry, rank: score(entry) }))
    .filter(({ rank }) => rank)
    .sort((a, b) => b.rank - a.rank)
    .map(({ entry }) => entry);
};

/** Signatures beyond the common ones, as text or bytes at an offset. */
const MORE: { extension: string; bytes: number[] | string; offset?: number }[] =
  [
    { extension: "7z", bytes: [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c] },
    { extension: "rar", bytes: "Rar!" },
    { extension: "xz", bytes: [0xfd, 0x37, 0x7a, 0x58, 0x5a] },
    { extension: "bz2", bytes: "BZh" },
    { extension: "zst", bytes: [0x28, 0xb5, 0x2f, 0xfd] },
    { extension: "tar", bytes: "ustar", offset: 257 },
    { extension: "exe", bytes: "MZ" },
    { extension: "sqlite", bytes: "SQLite format 3" },
    { extension: "psd", bytes: "8BPS" },
    { extension: "tif", bytes: [0x49, 0x49, 0x2a, 0x00] },
    { extension: "tif", bytes: [0x4d, 0x4d, 0x00, 0x2a] },
    { extension: "heic", bytes: "ftyphei", offset: 4 },
    { extension: "heic", bytes: "ftypmif1", offset: 4 },
    { extension: "mov", bytes: "ftypqt", offset: 4 },
    { extension: "m4a", bytes: "ftypM4A", offset: 4 },
    { extension: "3gp", bytes: "ftyp3g", offset: 4 },
    { extension: "flac", bytes: "fLaC" },
    { extension: "mp3", bytes: [0xff, 0xfb] },
    { extension: "mid", bytes: "MThd" },
    { extension: "avi", bytes: "AVI ", offset: 8 },
    { extension: "flv", bytes: "FLV" },
    { extension: "ttf", bytes: [0x00, 0x01, 0x00, 0x00, 0x00] },
    { extension: "otf", bytes: "OTTO" },
    { extension: "rtf", bytes: "{\\rtf" },
    { extension: "eps", bytes: "%!PS" },
    { extension: "parquet", bytes: "PAR1" },
    { extension: "glb", bytes: "glTF" },
    {
      extension: "jxl",
      bytes: [0x00, 0x00, 0x00, 0x0c, 0x4a, 0x58, 0x4c, 0x20],
    },
  ];

/** Files inside a ZIP that show which kind of document it really is. */
const ZIP_KINDS: [string, string][] = [
  ["word/document.xml", "docx"],
  ["xl/workbook", "xlsx"],
  ["ppt/presentation.xml", "pptx"],
  ["AndroidManifest.xml", "apk"],
  ["opendocument.text", "odt"],
  ["opendocument.spreadsheet", "ods"],
  ["opendocument.presentation", "odp"],
  ["application/epub+zip", "epub"],
  ["META-INF/MANIFEST.MF", "jar"],
];

/** Text files that can be recognised by how they start. */
const TEXT_STARTS: [RegExp, string][] = [
  [
    /^(?:<\?xml[^>]*\?>\s*)?(?:<!--[\s\S]*?-->\s*)*(?:<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i,
    "svg",
  ],
  [/^(?:<!doctype html|<html[\s>])/i, "html"],
  [/^<\?xml/i, "xml"],
  [/^-----BEGIN /, "pem"],
  [/^BEGIN:VCALENDAR/, "ics"],
  [/^BEGIN:VCARD/, "vcf"],
  [/^WEBVTT/, "vtt"],
  [/^#EXTM3U/, "m3u8"],
  [/^#!.*\b(?:ba|z|da)?sh\b/, "sh"],
];

export type Identified = {
  entry: MimeEntry;
  /** Read from the contents, or only guessed from the name. */
  by: "contents" | "name" | "text" | "nothing";
  /** The extension of the name when it belongs to another type. */
  mismatch?: string;
};

/** Finds the entry for an extension. */
const byExtension = (extension: string): MimeEntry | undefined =>
  MIME_TYPES.find(({ extensions }) => extensions.includes(extension));

/** Reads bytes as Latin text, for finding names inside a binary file. */
const asLatin = (bytes: Uint8Array): string =>
  new TextDecoder("latin1").decode(bytes);

/** Recognises the type by its contents alone. */
const detect = (start: Uint8Array, end: Uint8Array): MimeEntry | undefined => {
  const extra = MORE.find(({ bytes, offset = 0 }) =>
    [...bytes].every(
      (item, i) =>
        start[offset + i] ===
        (typeof item === "string" ? item.charCodeAt(0) : item),
    ),
  );
  if (extra) return byExtension(extra.extension);
  const common = detectFileType(start);
  if (common?.extension !== "zip")
    return common && (byExtension(common.extension) ?? undefined);
  const names = asLatin(start) + asLatin(end);
  const kind = ZIP_KINDS.find(([name]) => names.includes(name));
  return byExtension(kind?.[1] ?? "zip");
};

/** Other endings that fit a type found by its contents. */
const ALSO_FITS: Record<string, RegExp> = {
  exe: /^(?:dll|sys|scr|cpl|ocx|drv|com)$/,
  gz: /^(?:tgz|svgz)$/,
  zip: /^(?:kmz|pages|numbers|key|xpi|ipa|usdz|3mf|whl)$/,
  docx: /^(?:docm|dotx|dotm)$/,
  xlsx: /^(?:xlsm|xltx|xltm|xlsb)$/,
  pptx: /^(?:pptm|potx|potm|ppsx|ppsm)$/,
  pem: /^(?:crt|cer|key|csr|pub)$/,
  tif: /^(?:cr2|nef|arw|dng|pef)$/,
  pdf: /^ai$/,
  heic: /^(?:heif|hif)$/,
};

/** Works out a file's type from its first and last bytes and its name. */
export const identifyFile = (
  name: string,
  start: Uint8Array,
  end: Uint8Array,
): Identified => {
  const extension = /\.([^.]+)$/.exec(name)?.[1].toLowerCase() ?? "";
  const named = byExtension(extension);
  const found = detect(start, end);
  /** Adds the extension when it doesn't belong to the type that was found. */
  const result = (entry: MimeEntry, by: Identified["by"]): Identified => ({
    entry,
    by,
    mismatch:
      extension &&
      !entry.extensions.includes(extension) &&
      !ALSO_FITS[entry.extensions[0]]?.test(extension) &&
      // An ending this page doesn't know isn't wrong, unless it hides a program.
      (named || entry.extensions[0] === "exe")
        ? extension
        : undefined,
  });
  if (found) {
    // Several formats share one container, and then the name is more exact.
    const related =
      named &&
      (found.mime === "application/zip"
        ? /zip|ar$|archive/.test(named.mime)
        : ["mp4", "webm", "ogg", "tif"].some(
            (item) => found.extensions[0] === item,
          ) && /^(?:audio|video)\//.test(named.mime));
    return related
      ? { entry: named, by: "contents" }
      : result(found, "contents");
  }
  if (start.length && !start.includes(0)) {
    const text = new TextDecoder()
      .decode(start)
      .replace(/^\ufeff/, "")
      .trimStart();
    const kind = TEXT_STARTS.find(([pattern]) => pattern.test(text));
    // A name such as .rss says more than "XML".
    if (kind && !(kind[1] === "xml" && named?.mime.includes("xml")))
      return result(byExtension(kind[1])!, "contents");
    if (!text.includes("\ufffd") || named?.mime.startsWith("text/"))
      return {
        entry: named ?? byExtension("txt")!,
        by: named ? "name" : "text",
      };
  }
  return named
    ? { entry: named, by: "name" }
    : { entry: byExtension("bin")!, by: "nothing" };
};

/** Writes the Content-Type header, naming the encoding for text. */
export const contentType = (mime: string): string =>
  /^text\/(?!event-stream)|javascript$/.test(mime)
    ? `Content-Type: ${mime}; charset=utf-8`
    : `Content-Type: ${mime}`;
