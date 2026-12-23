import { Problem } from "../_kit/problems";

/** A folder in a compound file, the container that Outlook and old Office programs write. */
export type Storage = {
  name: string;
  /** Streams by their upper-case name. */
  streams: Map<string, () => Uint8Array<ArrayBuffer>>;
  storages: Storage[];
};

const SIGNATURE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
/** Sector numbers from here on have a meaning of their own, such as the end of a chain. */
const SPECIAL = 0xfffffffa;
const ENTRY = 128;
const NOTHING = 0xffffffff;
const DAMAGED = "This Outlook file is damaged or cut off. Get a fresh copy.";

/** Tells whether data begins like a compound file. */
export const isCompound = (bytes: Uint8Array): boolean =>
  SIGNATURE.every((byte, index) => bytes[index] === byte);

/** Opens a compound file and gives its topmost folder. */
export const openCompound = (bytes: Uint8Array<ArrayBuffer>): Storage => {
  if (!isCompound(bytes) || bytes.length < 512) throw new Problem(DAMAGED);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const sectorShift = view.getUint16(30, true);
  const smallShift = view.getUint16(32, true);
  if (![9, 12].includes(sectorShift) || smallShift !== 6)
    throw new Problem(DAMAGED);
  const sectorSize = 1 << sectorShift;
  const perSector = sectorSize / 4;

  /** Gives where a sector starts. */
  const startOf = (sector: number) => (sector + 1) * sectorSize;
  /** Reads a number of a sector, or "nothing" beyond the end of the file. */
  const numberAt = (sector: number, index: number) => {
    const at = startOf(sector) + index * 4;
    return at + 4 <= bytes.length ? view.getUint32(at, true) : NOTHING;
  };

  // The list of sectors that hold the allocation table begins in the header and may go on elsewhere.
  const tableSectors: number[] = [];
  for (let index = 0; index < 109; index += 1)
    tableSectors.push(view.getUint32(76 + index * 4, true));
  const seenLists = new Set<number>();
  let list = view.getUint32(68, true);
  while (list < SPECIAL && !seenLists.has(list)) {
    seenLists.add(list);
    for (let index = 0; index < perSector - 1; index += 1)
      tableSectors.push(numberAt(list, index));
    list = numberAt(list, perSector - 1);
  }
  const table = tableSectors.filter((sector) => sector < SPECIAL);

  /** Finds the sector after another one. */
  const next = (sector: number) => {
    const holder = table[Math.floor(sector / perSector)];
    return holder === undefined
      ? NOTHING
      : numberAt(holder, sector % perSector);
  };
  /** Follows a chain of sectors. A damaged one ends early instead of running in circles. */
  const chain = (first: number, follow: (sector: number) => number) => {
    const sectors: number[] = [];
    const seen = new Set<number>();
    for (let at = first; at < SPECIAL && !seen.has(at); at = follow(at)) {
      seen.add(at);
      sectors.push(at);
    }
    return sectors;
  };
  /** Puts the parts of a stream together. */
  const gather = (
    from: Uint8Array,
    starts: readonly number[],
    piece: number,
    size: number,
  ) => {
    const result = new Uint8Array(Math.min(size, starts.length * piece));
    for (const [index, start] of starts.entries()) {
      const at = index * piece;
      if (at >= result.length) break;
      const end = start + Math.min(piece, result.length - at);
      result.set(from.subarray(start, end), at);
    }
    return result;
  };

  const directory = gather(
    bytes,
    chain(view.getUint32(48, true), next).map(startOf),
    sectorSize,
    Infinity,
  );
  const entries = new DataView(directory.buffer);
  const count = Math.floor(directory.length / ENTRY);
  if (!count) throw new Problem(DAMAGED);

  const small = gather(
    bytes,
    chain(entries.getUint32(116, true), next).map(startOf),
    sectorSize,
    entries.getUint32(120, true),
  );
  const smallTable = new DataView(
    gather(
      bytes,
      chain(view.getUint32(60, true), next).map(startOf),
      sectorSize,
      Infinity,
    ).buffer,
  );
  /** Finds the small sector after another one. */
  const nextSmall = (sector: number) =>
    sector * 4 + 4 <= smallTable.byteLength
      ? smallTable.getUint32(sector * 4, true)
      : NOTHING;
  const cutoff = view.getUint32(56, true);

  /** Reads the content of a stream. */
  const read = (id: number) => () => {
    const first = entries.getUint32(id * ENTRY + 116, true);
    const size = entries.getUint32(id * ENTRY + 120, true);
    return size < cutoff
      ? gather(
          small,
          chain(first, nextSmall).map((sector) => sector * 64),
          64,
          size,
        )
      : gather(bytes, chain(first, next).map(startOf), sectorSize, size);
  };

  const used = new Set<number>();
  /** Reads a folder with everything in it. */
  const readStorage = (id: number, name: string): Storage => {
    const storage: Storage = { name, streams: new Map(), storages: [] };
    // Siblings form a tree, which is walked with a list of its own, since damaged ones can be very deep.
    const waiting = [entries.getUint32(id * ENTRY + 76, true)];
    while (waiting.length) {
      const at = waiting.pop()!;
      if (at >= count || used.has(at)) continue;
      used.add(at);
      const start = at * ENTRY;
      waiting.push(
        entries.getUint32(start + 68, true),
        entries.getUint32(start + 72, true),
      );
      const length = Math.min(64, entries.getUint16(start + 64, true));
      const child = new TextDecoder("utf-16le").decode(
        directory.subarray(start, start + Math.max(0, length - 2)),
      );
      const type = directory[start + 66];
      if (type === 2) storage.streams.set(child.toUpperCase(), read(at));
      if (type === 1 && used.size < 100_000)
        storage.storages.push(readStorage(at, child));
    }
    // Names end in a number that gives the order.
    storage.storages.sort((a, b) => (a.name < b.name ? -1 : 1));
    return storage;
  };
  used.add(0);
  return readStorage(0, "");
};
