import { updateCrc } from "../_kit/crc";

const PIECE = 4 * 1024 * 1024;

const LOCAL = 0x04034b50;
const CENTRAL = 0x02014b50;
const DESCRIPTOR = 0x08074b50;
const END = 0x06054b50;
const END_64 = 0x06064b50;
/** Marks a size that is stored elsewhere because it needs more than 32 bits. */
const ELSEWHERE = 0xffffffff;

/** Reads parts of a file, keeping the last one, since most reads are close to each other. */
export const partReader = (file: Blob) => {
  let start = 0;
  let bytes = new Uint8Array(0);
  /** Reads bytes; fewer when the file ends before. */
  const read = async (at: number, length: number): Promise<Uint8Array> => {
    const end = Math.min(at + length, file.size);
    if (at < start || end > start + bytes.length) {
      start = at;
      bytes = new Uint8Array(
        await file.slice(at, Math.max(end, at + PIECE)).arrayBuffer(),
      );
    }
    return bytes.subarray(at - start, Math.max(at, end) - start);
  };
  return { read, size: file.size };
};

export type PartReader = ReturnType<typeof partReader>;

export type Mark = { at: number; sign: number };

const SIGNS = new Set([LOCAL, CENTRAL, DESCRIPTOR, END, END_64]);

/** Finds the next of the marks that ZIP puts in front of its parts. */
export const nextMark = async (
  { read, size }: PartReader,
  from: number,
): Promise<Mark | undefined> => {
  for (let at = from; at + 4 <= size;) {
    const bytes = await read(at, PIECE);
    // The last three bytes are looked at again with the next piece.
    for (
      let place = bytes.indexOf(0x50);
      place >= 0 && place + 4 <= bytes.length;
      place = bytes.indexOf(0x50, place + 1)
    ) {
      if (bytes[place + 1] !== 0x4b) continue;
      const sign = 0x4b50 | (bytes[place + 2] << 16) | (bytes[place + 3] << 24);
      if (SIGNS.has(sign)) return { at: at + place, sign };
    }
    at += Math.max(1, bytes.length - 3);
  }
  return undefined;
};

export type Header = {
  name: Uint8Array;
  /** Whether the name says that it is in UTF-8. */
  unicode: boolean;
  locked: boolean;
  method: number;
  modified: number;
  crc: number;
  packed: number;
  size: number;
  /** Whether checksum and sizes come after the data. */
  later: boolean;
  dataAt: number;
};

/** Turns the date of a ZIP entry, which is in local time, into milliseconds. */
const dosDate = (date: number, time: number): number =>
  new Date(
    1980 + (date >> 9),
    ((date >> 5) & 15) - 1,
    date & 31,
    time >> 11,
    (time >> 5) & 63,
    (time & 31) * 2,
  ).getTime();

/** Reads the header in front of a file. Undefined when the mark was there by chance or the header is cut off. */
export const readHeader = async (
  { read }: PartReader,
  at: number,
): Promise<Header | undefined> => {
  const fixed = await read(at, 30);
  if (fixed.length < 30) return undefined;
  const view = new DataView(fixed.buffer, fixed.byteOffset, 30);
  const flags = view.getUint16(6, true);
  const method = view.getUint16(8, true);
  const nameLength = view.getUint16(26, true);
  const extraLength = view.getUint16(28, true);
  if (view.getUint8(4) > 63 || method > 99 || !nameLength) return undefined;
  const crc = view.getUint32(14, true);
  let packed = view.getUint32(18, true);
  let size = view.getUint32(22, true);
  const modified = dosDate(view.getUint16(12, true), view.getUint16(10, true));
  const rest = await read(at + 30, nameLength + extraLength);
  if (rest.length < nameLength) return undefined;
  const name = rest.slice(0, nameLength);
  if (name.some((byte) => byte < 0x20)) return undefined;
  const extra = rest.slice(nameLength);
  const extraView = new DataView(extra.buffer, extra.byteOffset, extra.length);
  for (let place = 0; place + 4 <= extra.length;) {
    const length = extraView.getUint16(place + 2, true);
    if (extraView.getUint16(place, true) === 1) {
      let value = place + 4;
      if (size === ELSEWHERE && value + 8 <= extra.length) {
        size = Number(extraView.getBigUint64(value, true));
        value += 8;
      }
      if (packed === ELSEWHERE && value + 8 <= extra.length)
        packed = Number(extraView.getBigUint64(value, true));
    }
    place += 4 + length;
  }
  return {
    name,
    unicode: (flags & 0x800) !== 0,
    locked: (flags & 1) !== 0,
    method,
    modified,
    crc,
    packed,
    size,
    later: (flags & 8) !== 0 && packed === 0,
    dataAt: at + 30 + nameLength + extraLength,
  };
};

/** Reads the name of a file from the table of contents at the end of a ZIP. */
export const readCentralName = async (
  { read }: PartReader,
  at: number,
): Promise<{ name: Uint8Array; next: number } | undefined> => {
  const fixed = await read(at, 46);
  if (fixed.length < 46) return undefined;
  const view = new DataView(fixed.buffer, fixed.byteOffset, 46);
  const nameLength = view.getUint16(28, true);
  const next =
    at + 46 + nameLength + view.getUint16(30, true) + view.getUint16(32, true);
  const name = (await read(at + 46, nameLength)).slice();
  return nameLength && name.length === nameLength ? { name, next } : undefined;
};

export type Extent = {
  end: number;
  crc: number;
  size: number;
  /** Whether the end is certain, because the sizes stored behind the data match. */
  sure: boolean;
};

/** Finds the end of data whose size is only stored behind it. */
export const findExtent = async (
  parts: PartReader,
  dataAt: number,
): Promise<Extent> => {
  let from = dataAt;
  let first: number | undefined;
  for (;;) {
    const mark = await nextMark(parts, from);
    if (!mark)
      return { end: first ?? parts.size, crc: 0, size: 0, sure: false };
    const packed = mark.at - dataAt;
    if (mark.sign === DESCRIPTOR) {
      const bytes = (await parts.read(mark.at, 24)).slice();
      const view = new DataView(bytes.buffer);
      // Large sizes take 64 bits. Only an empty file looks the same in 32, and packs to 2 bytes at most.
      if (
        bytes.length === 24 &&
        packed > 2 &&
        view.getBigUint64(8, true) === BigInt(packed)
      )
        return {
          end: mark.at,
          crc: view.getUint32(4, true),
          size: Number(view.getBigUint64(16, true)),
          sure: true,
        };
      if (bytes.length >= 16 && view.getUint32(8, true) === packed)
        return {
          end: mark.at,
          crc: view.getUint32(4, true),
          size: view.getUint32(12, true),
          sure: true,
        };
    } else {
      // Some programs leave out the mark in front of the sizes.
      if (packed >= 12) {
        const bytes = (await parts.read(mark.at - 12, 12)).slice();
        const view = new DataView(bytes.buffer);
        if (view.getUint32(4, true) === packed - 12)
          return {
            end: mark.at - 12,
            crc: view.getUint32(0, true),
            size: view.getUint32(8, true),
            sure: true,
          };
      }
      // Data can contain a mark by chance, so only a readable header counts as the next file.
      if (
        first === undefined &&
        (mark.sign !== LOCAL || (await readHeader(parts, mark.at)))
      )
        first = mark.at;
    }
    from = mark.at + 4;
  }
};

/** Whether a mark starts a file. */
export const isLocal = ({ sign }: Mark): boolean => sign === LOCAL;
/** Whether a mark starts a line in the table of contents. */
export const isCentral = ({ sign }: Mark): boolean => sign === CENTRAL;

/** Works out the checksum of a file. */
export const crcOf = async (data: Blob): Promise<number> => {
  let crc = 0;
  for (let at = 0; at < data.size; at += PIECE)
    crc = updateCrc(
      crc,
      new Uint8Array(await data.slice(at, at + PIECE).arrayBuffer()),
    );
  return crc;
};
