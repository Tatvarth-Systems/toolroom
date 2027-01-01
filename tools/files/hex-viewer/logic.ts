/** Bytes that are shown at a time. The page scrolls through them by itself, which keeps it quick in every browser. */
export const PART = 64 * 1024;
/** Most places that a search lists. */
export const MOST_HITS = 10_000;

/** Bytes to look for. Letters may come in several encodings, so there can be more than one. */
export type Needle = {
  bytes: number[];
  ignoreCase: boolean;
  /** Text with two bytes for each letter, where only some bytes are English letters. */
  wide?: boolean;
};

export type SearchKind = "text" | "hex";

/** Reads a place in a file: "1200", "0x4B0" or "4B0h". */
export const parsePlace = (text: string): number | undefined => {
  const clean = text.trim().replace(/[\s,_]/g, "");
  const hex = /^(?:0x|\$)([\da-f]+)$|^([\da-f]+)h$/i.exec(clean);
  if (hex) return Number.parseInt(hex[1] ?? hex[2], 16);
  return /^\d+$/.test(clean) ? Number(clean) : undefined;
};

/** A stretch of a file, with its last byte included. */
export type Range = { from: number; to: number };

/** Reads a place or a stretch such as "0x10-0x1F", kept inside the file. */
export const parseRange = (text: string, size: number): Range | undefined => {
  const [first, second, ...more] = text.split(/\s*(?:-|–|to)\s*/i);
  const from = parsePlace(first);
  const to = second === undefined ? from : parsePlace(second);
  if (more.length || from === undefined || to === undefined) return undefined;
  if (Math.min(from, to) >= size) return undefined;
  return {
    from: Math.min(from, to),
    to: Math.min(Math.max(from, to), size - 1),
  };
};

/** Reads bytes such as "FF D8 ff", "0xFF,0xD8" or "\\xFF\\xD8"; undefined when it isn't hex. */
export const parseHex = (text: string): number[] | undefined => {
  const digits = text.replace(/0x|\\x|[\s,;:-]/gi, "");
  if (!digits || digits.length % 2 || /[^\da-f]/i.test(digits))
    return undefined;
  return digits.match(/../g)!.map((pair) => Number.parseInt(pair, 16));
};

/** Turns what was typed into bytes. Text is looked for as UTF-8 and as Windows programs store it, in UTF-16. */
export const toNeedles = (
  query: string,
  kind: SearchKind,
  matchCase: boolean,
): Needle[] => {
  if (kind === "hex") {
    const bytes = parseHex(query);
    return bytes ? [{ bytes, ignoreCase: false }] : [];
  }
  if (!query) return [];
  const wide = Array.from({ length: query.length }, (_, index) =>
    query.charCodeAt(index),
  );
  return [
    {
      bytes: [...new TextEncoder().encode(query)],
      ignoreCase: !matchCase,
    },
    {
      bytes: wide.flatMap((unit) => [unit & 255, unit >> 8]),
      ignoreCase: !matchCase,
      wide: true,
    },
  ];
};

/** Writes a byte as two digits. */
export const hexByte = (byte: number): string =>
  byte.toString(16).toUpperCase().padStart(2, "0");

/** Writes a byte as its letter, or a dot when it has none. */
export const letterOf = (byte: number): string =>
  byte >= 32 && byte < 127 ? String.fromCharCode(byte) : "·";

/** Writes a place with as many digits as the largest place of the file needs, at least eight. */
export const placeText = (place: number, size: number): string =>
  place
    .toString(16)
    .toUpperCase()
    .padStart(Math.max(8, size.toString(16).length), "0");

/** Kinds of bytes that get a color, so that patterns stand out. */
export const byteClass = (byte: number): string => {
  if (byte === 0) return "text-muted/50";
  if (byte >= 33 && byte < 127) return "text-foreground";
  return byte < 128 ? "text-muted" : "text-accent";
};

export type Reading = { label: string; value: string };

/** Writes a moment that a number could stand for, when it is a likely one. */
const momentOf = (seconds: number): string => {
  // Between 1980 and 2100; other numbers are hardly ever dates.
  if (seconds < 315_532_800 || seconds > 4_102_444_800) return "";
  return `${new Date(seconds * 1000).toISOString().slice(0, 19).replace("T", " ")} UTC`;
};

/** Reads the bytes at a place as numbers, a letter and a date. */
export const readValues = (bytes: Uint8Array, little: boolean): Reading[] => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const readings: Reading[] = [];
  /** Adds a reading when there are enough bytes left. */
  const add = (length: number, label: string, read: () => string) => {
    if (bytes.length < length) return;
    const value = read();
    if (value) readings.push({ label, value });
  };
  add(1, "8 bits", () => {
    const [plain, signed] = [view.getUint8(0), view.getInt8(0)];
    return plain === signed ? `${plain}` : `${plain} or ${signed}`;
  });
  add(1, "Binary", () => view.getUint8(0).toString(2).padStart(8, "0"));
  add(2, "16 bits", () => {
    const [plain, signed] = [
      view.getUint16(0, little),
      view.getInt16(0, little),
    ];
    return plain === signed ? `${plain}` : `${plain} or ${signed}`;
  });
  add(4, "32 bits", () => {
    const [plain, signed] = [
      view.getUint32(0, little),
      view.getInt32(0, little),
    ];
    return plain === signed ? `${plain}` : `${plain} or ${signed}`;
  });
  add(8, "64 bits", () => {
    const plain = view.getBigUint64(0, little);
    const signed = view.getBigInt64(0, little);
    return plain === signed ? `${plain}` : `${plain} or ${signed}`;
  });
  add(4, "Decimal, 32 bits", () =>
    String(Number(view.getFloat32(0, little).toPrecision(7))),
  );
  add(8, "Decimal, 64 bits", () => String(view.getFloat64(0, little)));
  add(1, "Letter (UTF-8)", () => {
    const text = new TextDecoder().decode(bytes.subarray(0, 4));
    const letter = String.fromCodePoint(text.codePointAt(0) ?? 0);
    return letter === "\ufffd" || letter < " " ? "" : letter;
  });
  add(4, "Date (Unix)", () => momentOf(view.getUint32(0, little)));
  return readings;
};

export type CopyKind = "hex" | "text" | "base64" | "c";

/** Writes marked bytes in the form that somebody wants to paste. */
export const writeBytes = (bytes: Uint8Array, kind: CopyKind): string => {
  if (kind === "text") return new TextDecoder().decode(bytes);
  if (kind === "base64") {
    let letters = "";
    for (const byte of bytes) letters += String.fromCharCode(byte);
    return btoa(letters);
  }
  const pairs = Array.from(bytes, hexByte);
  return kind === "hex"
    ? pairs.join(" ")
    : `{ ${pairs.map((pair) => `0x${pair}`).join(", ")} }`;
};
