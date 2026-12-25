/** One entry of a tag, as it is in the file. */
export type Frame = {
  id: string;
  /** Two bytes of switches. */
  flags: readonly [number, number];
  data: Uint8Array;
};

/** ID3v2.3, which everything reads, or ID3v2.4. */
export type Version = 3 | 4;

/** Names of ID3v2.2, which old versions of iTunes wrote, and what they are called today. */
const OLD_NAMES: Record<string, string> = {
  TT1: "TIT1",
  TT2: "TIT2",
  TT3: "TIT3",
  TP1: "TPE1",
  TP2: "TPE2",
  TP3: "TPE3",
  TP4: "TPE4",
  TAL: "TALB",
  TRK: "TRCK",
  TPA: "TPOS",
  TYE: "TYER",
  TCO: "TCON",
  TCM: "TCOM",
  TXT: "TEXT",
  TBP: "TBPM",
  TCP: "TCMP",
  TKE: "TKEY",
  TLA: "TLAN",
  TPB: "TPUB",
  TRC: "TSRC",
  TEN: "TENC",
  TSS: "TSSE",
  TXX: "TXXX",
  COM: "COMM",
  ULT: "USLT",
  PIC: "APIC",
};

/** Reads a number of four bytes that hold seven bits each. */
export const readSafeSize = (bytes: Uint8Array, at: number): number =>
  bytes
    .subarray(at, at + 4)
    .reduce((size, byte) => size * 128 + (byte & 127), 0);

/** Writes a number into four bytes of seven bits each. */
const safeSize = (size: number): number[] =>
  [21, 14, 7, 0].map((shift) => (size >>> shift) & 127);

/** Reads a number of a few whole bytes. */
const readSize = (bytes: Uint8Array, at: number, count: number): number =>
  bytes.subarray(at, at + count).reduce((size, byte) => size * 256 + byte, 0);

/** Takes out the zeros that were put behind each 255 to protect old players. */
const undoProtection = (bytes: Uint8Array): Uint8Array =>
  bytes.filter((byte, index) => byte !== 0 || bytes[index - 1] !== 255);

/** Joins pieces of bytes. */
export const joinBytes = (
  ...pieces: readonly ArrayLike<number>[]
): Uint8Array<ArrayBuffer> => {
  const joined = new Uint8Array(
    pieces.reduce((sum, { length }) => sum + length, 0),
  );
  let at = 0;
  for (const piece of pieces) {
    joined.set(piece, at);
    at += piece.length;
  }
  return joined;
};

/** Rebuilds a picture of ID3v2.2, which names its format in three letters. */
const renewPicture = (data: Uint8Array): Uint8Array => {
  const format = String.fromCharCode(...data.subarray(1, 4)).toUpperCase();
  const mime = format === "PNG" ? "image/png" : "image/jpeg";
  return joinBytes([data[0]], encodeAscii(`${mime}\0`), data.subarray(4));
};

/** Turns plain letters into bytes. */
const encodeAscii = (text: string): number[] =>
  Array.from(text, (letter) => letter.charCodeAt(0));

/** Whether a frame could start at a place, or the tag ends there. */
const isFrameStart = (body: Uint8Array, at: number): boolean =>
  at >= body.length ||
  body[at] === 0 ||
  (at + 4 <= body.length &&
    /^[A-Z][A-Z0-9]{3}$/.test(
      String.fromCharCode(...body.subarray(at, at + 4)),
    ));

/** Reads all entries of a tag. Stops quietly where it is damaged. */
export const readFrames = (
  whole: Uint8Array,
  /** Second number of the version: 2, 3 or 4. */
  version: number,
  flags: number,
): Frame[] => {
  // In 2.4 each entry says for itself whether it is protected.
  const body = version < 4 && flags & 0x80 ? undoProtection(whole) : whole;
  let at = 0;
  if (version > 2 && flags & 0x40)
    at = version === 3 ? 4 + readSize(body, 0, 4) : readSafeSize(body, 0);
  const letters = version === 2 ? 3 : 4;
  const header = version === 2 ? 6 : 10;
  const frames: Frame[] = [];
  while (at + header < body.length) {
    const name = String.fromCharCode(...body.subarray(at, at + letters));
    if (!/^[A-Z][A-Z0-9]+$/.test(name)) break;
    let size =
      version === 4
        ? readSafeSize(body, at + 4)
        : readSize(body, at + letters, letters);
    // Old versions of iTunes wrote sizes of 2.4 the way 2.3 does.
    if (version === 4 && !isFrameStart(body, at + header + size)) {
      const plain = readSize(body, at + 4, 4);
      if (isFrameStart(body, at + header + plain)) size = plain;
    }
    const from = at + header;
    if (from + size > body.length) break;
    const data = body.slice(from, from + size);
    if (version > 2)
      frames.push({ id: name, flags: [body[at + 8], body[at + 9]], data });
    else if (OLD_NAMES[name])
      frames.push({
        id: OLD_NAMES[name],
        flags: [0, 0],
        data: name === "PIC" ? renewPicture(data) : data,
      });
    at = from + size;
  }
  return frames;
};

/** Gives what is inside of an entry, or nothing if it is packed or locked. */
export const contentOf = (
  { flags: [, how], data }: Frame,
  version: Version,
): Uint8Array | undefined => {
  if (version === 3) {
    if (how & 0xc0) return undefined;
    return how & 0x20 ? data.subarray(1) : data;
  }
  if (how & 0x0c) return undefined;
  const skip = (how & 0x40 ? 1 : 0) + (how & 0x01 ? 4 : 0);
  const content = data.subarray(skip);
  return how & 0x02 ? undoProtection(content) : content;
};

/** Reads letters in one of the four ways a tag can hold them. */
export const decodeText = (encoding: number, bytes: Uint8Array): string => {
  if (encoding === 1) {
    const isBig = bytes[0] === 0xfe && bytes[1] === 0xff;
    return new TextDecoder(isBig ? "utf-16be" : "utf-16le").decode(bytes);
  }
  if (encoding === 2) return new TextDecoder("utf-16be").decode(bytes);
  return new TextDecoder(encoding === 3 ? "utf-8" : "windows-1252").decode(
    bytes,
  );
};

/** Splits bytes at the first end mark: the text before it, and the bytes behind it. */
export const splitText = (
  encoding: number,
  bytes: Uint8Array,
): [text: string, rest: Uint8Array] => {
  const width = encoding === 1 || encoding === 2 ? 2 : 1;
  let end = 0;
  while (
    end < bytes.length &&
    (bytes[end] !== 0 || (width === 2 && bytes[end + 1] !== 0))
  )
    end += width;
  return [
    decodeText(encoding, bytes.subarray(0, end)),
    bytes.subarray(end + width),
  ];
};

/** Picks the simplest way to hold some texts, so that old players and car radios can read them. */
export const encodingFor = (
  version: Version,
  ...texts: readonly string[]
): number =>
  texts.every((text) => /^[\x00-\x7f]*$/.test(text))
    ? 0
    : version === 4
      ? 3
      : 1;

/** Turns letters into bytes. */
export const encodeText = (encoding: number, text: string): Uint8Array => {
  if (encoding === 0) return Uint8Array.from(encodeAscii(text));
  if (encoding === 3) return new TextEncoder().encode(text);
  const bytes = new Uint8Array(2 + text.length * 2);
  const view = new DataView(bytes.buffer);
  view.setUint16(0, 0xfeff, true);
  for (let index = 0; index < text.length; index += 1)
    view.setUint16(2 + index * 2, text.charCodeAt(index), true);
  return bytes;
};

/** The mark behind a text that something else follows. */
export const endMark = (encoding: number): Uint8Array =>
  new Uint8Array(encoding === 1 ? 2 : 1);

/** Writes a whole tag. Without entries there is none. */
export const writeFrames = (
  frames: readonly Frame[],
  version: Version,
): Uint8Array<ArrayBuffer> => {
  if (!frames.length) return new Uint8Array(0);
  const body = joinBytes(
    ...frames.flatMap(({ id, flags, data }) => {
      const { length } = data;
      const size =
        version === 4
          ? safeSize(length)
          : [24, 16, 8, 0].map((shift) => (length >>> shift) & 255);
      return [[...encodeAscii(id), ...size, ...flags], data];
    }),
  );
  return joinBytes(
    [...encodeAscii("ID3"), version, 0, 0, ...safeSize(body.length)],
    body,
  );
};
