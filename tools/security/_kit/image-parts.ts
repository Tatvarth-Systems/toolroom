import { crc32 } from "@/tools/data/_table/zip";
import { concatBytes, type Bytes } from "@/tools/developer/_kit/bytes";

export type ImageFormat = "JPEG" | "PNG" | "WebP" | "HEIC" | "AVIF";

export type PartKind =
  | "image"
  | "color"
  | "exif"
  | "xmp"
  | "iptc"
  | "credentials"
  | "text"
  | "extra"
  | "other";

/** A stretch of an image file and what it holds. */
export type Part = {
  kind: PartKind;
  start: number;
  end: number;
  /** The content without the wrapping of its format. */
  body: Uint8Array;
  /** The chunk or segment name, e.g. "tEXt". */
  name: string;
};

export type ImageFile = {
  format: ImageFormat;
  bytes: Uint8Array;
  parts: Part[];
};

const DAMAGED = "The file is damaged or incomplete.";

/** Reads bytes as Latin-1, which never fails and keeps ASCII as it is. */
export const latin1 = (bytes: Uint8Array): string => {
  let text = "";
  for (let i = 0; i < bytes.length; i += 8192)
    text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return text;
};

/** Returns a view for reading numbers. */
const viewOf = (bytes: Uint8Array): DataView =>
  new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

/** Returns whether bytes begin with an ASCII text at a position. */
const hasText = (bytes: Uint8Array, text: string, at = 0): boolean =>
  latin1(bytes.subarray(at, at + text.length)) === text;

const EXIF = "Exif\0\0";
const XMP = "http://ns.adobe.com/xap/1.0/\0";
const XMP_MORE = "http://ns.adobe.com/xmp/extension/\0";

/** Says what a JPEG segment holds, from its marker and first bytes. */
const readSegment = (marker: number, body: Uint8Array): [PartKind, number] => {
  if (marker === 0xfe) return ["text", 0];
  if (marker < 0xe0 || marker > 0xef) return ["image", 0];
  if (marker === 0xe0 && hasText(body, "JFIF\0")) return ["image", 0];
  if (marker === 0xe1 && hasText(body, EXIF)) return ["exif", EXIF.length];
  if (marker === 0xe1 && hasText(body, XMP)) return ["xmp", XMP.length];
  // 32 bytes of digest and 8 of position come before the continued text.
  if (marker === 0xe1 && hasText(body, XMP_MORE))
    return ["xmp", XMP_MORE.length + 40];
  if (marker === 0xe2 && hasText(body, "ICC_PROFILE\0")) return ["color", 14];
  if (marker === 0xeb) return ["credentials", 0];
  if (marker === 0xed) return ["iptc", 0];
  // Adobe's marker says how colours are stored. Without it some files turn green or inverted.
  if (marker === 0xee && hasText(body, "Adobe")) return ["image", 0];
  return ["other", 0];
};

/** Splits a JPEG into its segments. */
const splitJpeg = (bytes: Uint8Array): Part[] => {
  const parts: Part[] = [];
  /** Adds a part. */
  const add = (
    kind: PartKind,
    start: number,
    end: number,
    skip = 0,
    name = "",
  ) =>
    parts.push({
      kind,
      start,
      end,
      body: bytes.subarray(start + skip, end),
      name,
    });
  add("image", 0, 2, 0, "SOI");
  let at = 2;
  while (at < bytes.length) {
    const start = at;
    if (bytes[at] !== 0xff) throw new Error(DAMAGED);
    // Any number of FF bytes may stand before a marker.
    while (bytes[at] === 0xff) at++;
    const marker = bytes[at++];
    if (marker === 0xd9) {
      add("image", start, at, 0, "EOI");
      if (at < bytes.length) add("extra", at, bytes.length, 0, "after the end");
      return parts;
    }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      add("image", start, at);
      continue;
    }
    const length = (bytes[at] << 8) | bytes[at + 1];
    const end = at + length;
    if (!(length >= 2) || end > bytes.length) throw new Error(DAMAGED);
    const [kind, skip] = readSegment(marker, bytes.subarray(at + 2, end));
    at = end;
    if (marker === 0xda) {
      // The picture follows until the next real marker; FF 00 and restart marks belong to it.
      while (at < bytes.length) {
        const next = bytes.indexOf(0xff, at);
        if (next < 0 || next + 1 >= bytes.length) {
          at = bytes.length;
          break;
        }
        const code = bytes[next + 1];
        if (code === 0 || (code >= 0xd0 && code <= 0xd7)) at = next + 2;
        else if (code === 0xff) at = next + 1;
        else {
          at = next;
          break;
        }
      }
    }
    add(
      kind,
      start,
      at,
      end - length - start + 2 + skip,
      marker >= 0xe0 && marker <= 0xef ? `APP${marker - 0xe0}` : "",
    );
  }
  // Some cameras leave out the end mark; browsers show such files.
  return parts;
};

const PNG_KINDS: Readonly<Record<string, PartKind>> = {
  iCCP: "color",
  eXIf: "exif",
  tEXt: "text",
  zTXt: "text",
  iTXt: "text",
  tIME: "text",
  caBX: "credentials",
};
/** PNG chunks that change how the picture looks, including animation. */
const PNG_IMAGE = new Set(
  "IHDR PLTE IDAT IEND tRNS gAMA cHRM sRGB sBIT bKGD pHYs hIST sPLT cICP mDCV cLLI acTL fcTL fdAT".split(
    " ",
  ),
);

/** Splits a PNG into its chunks. */
const splitPng = (bytes: Uint8Array): Part[] => {
  const parts: Part[] = [
    { kind: "image", start: 0, end: 8, body: bytes.subarray(0, 8), name: "" },
  ];
  const view = viewOf(bytes);
  let at = 8;
  while (at + 12 <= bytes.length) {
    const length = view.getUint32(at);
    const end = at + 12 + length;
    if (end > bytes.length) throw new Error(DAMAGED);
    const name = latin1(bytes.subarray(at + 4, at + 8));
    const body = bytes.subarray(at + 8, end - 4);
    parts.push({
      kind: PNG_IMAGE.has(name)
        ? "image"
        : name === "iTXt" && hasText(body, "XML:com.adobe.xmp\0")
          ? "xmp"
          : (PNG_KINDS[name] ?? "other"),
      start: at,
      end,
      body:
        name === "iTXt" && hasText(body, "XML:com.adobe.xmp\0")
          ? body.subarray(22)
          : body,
      name,
    });
    at = end;
    if (name === "IEND") {
      if (at < bytes.length)
        parts.push({
          kind: "extra",
          start: at,
          end: bytes.length,
          body: bytes.subarray(at),
          name: "after the end",
        });
      return parts;
    }
  }
  throw new Error(DAMAGED);
};

const WEBP_KINDS: Readonly<Record<string, PartKind>> = {
  VP8X: "image",
  "VP8 ": "image",
  VP8L: "image",
  ALPH: "image",
  ANIM: "image",
  ANMF: "image",
  ICCP: "color",
  EXIF: "exif",
  "XMP ": "xmp",
  C2PA: "credentials",
};

/** Splits a WebP into its chunks. */
const splitWebp = (bytes: Uint8Array): Part[] => {
  const view = viewOf(bytes);
  const fileEnd = Math.min(8 + view.getUint32(4, true), bytes.length);
  const parts: Part[] = [];
  let at = 12;
  while (at + 8 <= fileEnd) {
    const name = latin1(bytes.subarray(at, at + 4));
    const length = view.getUint32(at + 4, true);
    if (at + 8 + length > bytes.length) throw new Error(DAMAGED);
    // Chunks are padded to an even length.
    const end = Math.min(at + 8 + length + (length % 2), bytes.length);
    const body = bytes.subarray(at + 8, at + 8 + length);
    parts.push({
      kind: WEBP_KINDS[name] ?? "other",
      start: at,
      end,
      body:
        name === "EXIF" && hasText(body, EXIF)
          ? body.subarray(EXIF.length)
          : body,
      name,
    });
    at = end;
  }
  if (!parts.some(({ kind }) => kind === "image")) throw new Error(DAMAGED);
  if (fileEnd < bytes.length)
    parts.push({
      kind: "extra",
      start: fileEnd,
      end: bytes.length,
      body: bytes.subarray(fileEnd),
      name: "after the end",
    });
  return parts;
};

type Box = { type: string; start: number; body: number; end: number };

/** Lists the boxes of an ISO media file between two positions. */
const readBoxes = (bytes: Uint8Array, from: number, to: number): Box[] => {
  const view = viewOf(bytes);
  const boxes: Box[] = [];
  let at = from;
  while (at + 8 <= to) {
    let size = view.getUint32(at);
    let body = at + 8;
    if (size === 1) {
      if (at + 16 > to) throw new Error(DAMAGED);
      size = Number(view.getBigUint64(at + 8));
      body += 8;
    } else if (size === 0) size = to - at;
    if (size < body - at || at + size > to) throw new Error(DAMAGED);
    boxes.push({
      type: latin1(bytes.subarray(at + 4, at + 8)),
      start: at,
      body,
      end: at + size,
    });
    at += size;
  }
  return boxes;
};

const C2PA_UUID = "d8fec3d61b0e483c92975828877ec481";
/** Top-level boxes that belong to the picture. */
const HEIF_IMAGE = new Set(["ftyp", "meta", "mdat", "moov", "free", "skip"]);

/** Finds the EXIF and XMP items of a HEIC or AVIF, whose places are listed in its "meta" box. */
const readHeifItems = (bytes: Uint8Array, meta: Box): Part[] => {
  const view = viewOf(bytes);
  // "meta" begins with 4 bytes of version and flags.
  const boxes = readBoxes(bytes, meta.body + 4, meta.end);
  const info = boxes.find(({ type }) => type === "iinf");
  const places = boxes.find(({ type }) => type === "iloc");
  const store = boxes.find(({ type }) => type === "idat");
  if (!info || !places) return [];

  const kinds = new Map<number, PartKind>();
  const infoStart = info.body + 4 + (bytes[info.body] === 0 ? 2 : 4);
  for (const entry of readBoxes(bytes, infoStart, info.end)) {
    const version = bytes[entry.body];
    if (entry.type !== "infe" || version < 2) continue;
    const wide = version === 2 ? 2 : 4;
    const id =
      wide === 2
        ? view.getUint16(entry.body + 4)
        : view.getUint32(entry.body + 4);
    // Skips the protection index.
    const typeAt = entry.body + 4 + wide + 2;
    const type = latin1(bytes.subarray(typeAt, typeAt + 4));
    if (type === "Exif") kinds.set(id, "exif");
    if (type === "mime") {
      const names = latin1(bytes.subarray(typeAt + 4, entry.end)).split("\0");
      kinds.set(id, names[1] === "application/rdf+xml" ? "xmp" : "other");
    }
  }

  let at = places.body;
  const version = bytes[at];
  const sizes = view.getUint16(at + 4);
  const [offsetSize, lengthSize, baseSize] = [12, 8, 4].map(
    (shift) => (sizes >> shift) & 15,
  );
  const indexSize = version ? sizes & 15 : 0;
  at += 6;
  /** Reads a number of 0, 2, 4 or 8 bytes and moves on. */
  const next = (size: number): number => {
    if (at + size > places.end) throw new Error(DAMAGED);
    const value =
      size === 0
        ? 0
        : size === 2
          ? view.getUint16(at)
          : size === 4
            ? view.getUint32(at)
            : Number(view.getBigUint64(at));
    at += size;
    return value;
  };
  const wide = version === 2 ? 4 : 2;
  const parts: Part[] = [];
  for (let count = next(wide); count > 0; count--) {
    const id = next(wide);
    // 0: a place in the file; 1: a place in the "idat" box.
    const method = version ? next(2) & 15 : 0;
    next(2);
    const base = next(baseSize);
    for (let extents = next(2); extents > 0; extents--) {
      next(indexSize);
      const start =
        base + next(offsetSize) + (method === 1 ? (store?.body ?? 0) : 0);
      const end = start + next(lengthSize);
      const kind = kinds.get(id);
      if (!kind || method > 1) continue;
      if (end > bytes.length) throw new Error(DAMAGED);
      const body = bytes.subarray(start, end);
      parts.push({
        kind,
        start,
        end,
        // EXIF items start with the distance to the TIFF header.
        body:
          kind === "exif" && body.length > 4
            ? body.subarray(4 + viewOf(body).getUint32(0))
            : body,
        name: kind === "exif" ? "Exif" : "mime",
      });
    }
  }
  return parts;
};

/** Lists the data of a HEIC or AVIF. Its parts overlap: items lie inside "mdat". */
const splitHeif = (bytes: Uint8Array): Part[] =>
  readBoxes(bytes, 0, bytes.length).flatMap((box): Part[] => {
    const body = bytes.subarray(box.body, box.end);
    const isUuid = box.type === "uuid";
    const credentials =
      isUuid &&
      Array.from(body.subarray(0, 16), (byte) =>
        byte.toString(16).padStart(2, "0"),
      ).join("") === C2PA_UUID;
    return [
      {
        kind: HEIF_IMAGE.has(box.type)
          ? "image"
          : credentials
            ? "credentials"
            : box.type === "mpvd"
              ? "extra"
              : "other",
        start: box.start,
        end: box.end,
        body,
        name: box.type,
      },
      ...(box.type === "meta" ? readHeifItems(bytes, box) : []),
    ];
  });

/** Recognises an image format by its first bytes. */
export const readFormat = (bytes: Uint8Array): ImageFormat | undefined => {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)
    return "JPEG";
  if (hasText(bytes, "\x89PNG\r\n\x1a\n")) return "PNG";
  if (hasText(bytes, "RIFF") && hasText(bytes, "WEBP", 8)) return "WebP";
  if (hasText(bytes, "ftyp", 4)) {
    const brands = latin1(bytes.subarray(8, 64));
    if (/^avi[fs]/.test(brands)) return "AVIF";
    if (/^(?:hei[cxms]|hev[cxms]|mif1|msf1)/.test(brands))
      return brands.includes("avif") ? "AVIF" : "HEIC";
  }
  return undefined;
};

/** Splits an image into the picture and everything stored beside it. Throws a sentence for the visitor. */
export const splitImage = (bytes: Uint8Array): ImageFile => {
  const format = readFormat(bytes);
  if (!format)
    throw new Error(
      "This isn't a JPEG, PNG, WebP, HEIC or AVIF image. Other formats aren't supported.",
    );
  const split = {
    JPEG: splitJpeg,
    PNG: splitPng,
    WebP: splitWebp,
    HEIC: splitHeif,
    AVIF: splitHeif,
  }[format];
  try {
    return { format, bytes, parts: split(bytes) };
  } catch {
    // Reading past the end of a damaged file raises errors of its own.
    throw new Error(DAMAGED);
  }
};

/** Builds EXIF data that holds nothing but how the picture has to be turned. */
const writeOrientation = (orientation: number): Bytes =>
  Uint8Array.from([
    ...[0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1],
    ...[0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0],
    ...[0, 0, 0, 0],
  ]);

/** Finds how the picture has to be turned, from 1 (not at all) to 8. */
export const readOrientation = (tiff: Uint8Array): number => {
  try {
    const view = viewOf(tiff);
    const little = tiff[0] === 0x49;
    const start = view.getUint32(4, little);
    const count = view.getUint16(start, little);
    for (let i = 0; i < count; i++) {
      const at = start + 2 + i * 12;
      if (view.getUint16(at, little) === 0x0112) {
        const value = view.getUint16(at + 8, little);
        return value >= 1 && value <= 8 ? value : 1;
      }
    }
  } catch {
    // Damaged EXIF counts as none.
  }
  return 1;
};

/** Returns whether a part tells something beyond the picture itself. */
export const isRemovable = ({ kind }: Part): boolean =>
  kind !== "image" && kind !== "color";

/** Wraps data as a PNG chunk. */
export const pngChunk = (name: string, body: Uint8Array): Uint8Array => {
  const named = concatBytes(new TextEncoder().encode(name), body);
  const frame = new Uint8Array(8);
  viewOf(frame).setUint32(0, body.length);
  viewOf(frame).setUint32(4, crc32(named));
  return concatBytes(frame.subarray(0, 4), named, frame.subarray(4));
};

/** Removes hidden data of a HEIC or AVIF in place, because moving anything would break its table of places. */
const cleanHeif = ({ bytes, parts }: ImageFile): Bytes => {
  const clean = new Uint8Array(bytes);
  let end = clean.length;
  const boxes = parts.filter(({ name }) => !["Exif", "mime"].includes(name));
  for (const part of parts.filter(isRemovable)) {
    if (part.name === "Exif") {
      clean.fill(0, part.start, part.end);
      // An empty but valid EXIF, so that strict programs still open the file. HEIC turns pictures without it.
      const empty = Uint8Array.from([
        0, 0, 0, 0, 0x4d, 0x4d, 0, 42, 0, 0, 0, 8,
      ]);
      if (part.end - part.start >= 18) clean.set(empty, part.start);
    } else if (part.name === "mime") clean.fill(0x20, part.start, part.end);
    else {
      clean.fill(0, part.start + 8, part.end);
      clean.set(new TextEncoder().encode("free"), part.start + 4);
    }
  }
  // Emptied boxes at the very end can go, as nothing lies behind them.
  for (const box of boxes.reverse()) {
    if (!isRemovable(box) || box.end !== end) break;
    end = box.start;
  }
  return clean.slice(0, end);
};

/** Removes everything but the picture and its colours. The picture itself is copied, never compressed again. */
export const cleanImage = (image: ImageFile): Bytes => {
  const { format, bytes, parts } = image;
  if (format === "HEIC" || format === "AVIF") return cleanHeif(image);
  const exif = parts.find(({ kind }) => kind === "exif");
  const orientation = exif ? readOrientation(exif.body) : 1;
  const turn = orientation === 1 ? undefined : writeOrientation(orientation);
  const kept = parts.filter((part) => !isRemovable(part));
  /** Copies a part as it is. */
  const raw = ({ start, end }: Part) => bytes.subarray(start, end);

  if (format === "JPEG") {
    const segment =
      turn &&
      concatBytes(
        Uint8Array.of(0xff, 0xe1, 0, turn.length + EXIF.length + 2),
        new TextEncoder().encode(EXIF),
        turn,
      );
    // The JFIF header, when there is one, has to stay first. It may hold a small preview, which goes.
    const jfif = kept[1]?.name === "APP0" ? kept[1] : undefined;
    const header =
      jfif &&
      concatBytes(
        Uint8Array.of(0xff, 0xe0, 0, 16),
        jfif.body.subarray(0, 12),
        Uint8Array.of(0, 0),
      );
    return concatBytes(
      raw(kept[0]),
      ...(header ? [header] : []),
      ...(segment ? [segment] : []),
      ...kept.slice(jfif ? 2 : 1).map(raw),
    );
  }

  if (format === "PNG")
    return concatBytes(
      ...kept.flatMap((part) =>
        part.name === "IHDR" && turn
          ? [raw(part), pngChunk("eXIf", turn)]
          : [raw(part)],
      ),
    );

  const chunks = kept.map((part) => {
    if (part.name !== "VP8X") return raw(part);
    const header = raw(part).slice();
    // Bits 3 and 2 announce EXIF and XMP.
    header[8] = (header[8] & ~0x0c) | (turn ? 0x08 : 0);
    return header;
  });
  if (turn && kept.some(({ name }) => name === "VP8X"))
    chunks.push(
      concatBytes(
        new TextEncoder().encode("EXIF"),
        Uint8Array.of(turn.length, 0, 0, 0),
        turn,
      ),
    );
  const body = concatBytes(new TextEncoder().encode("WEBP"), ...chunks);
  const size = new Uint8Array(4);
  viewOf(size).setUint32(0, body.length, true);
  return concatBytes(new TextEncoder().encode("RIFF"), size, body);
};
