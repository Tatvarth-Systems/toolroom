import type { Report } from "../_kit/types";
import { MOST_HITS, type Needle } from "./logic";

/** Bytes looked at in one step. */
const STEP = 8_000_000;

export type Hit = { at: number; length: number };
export type Hits = { hits: Hit[]; more: boolean };

/** Makes a small letter of a capital one. Only English letters have both in a single byte. */
const lower = (byte: number): number =>
  byte >= 65 && byte <= 90 ? byte + 32 : byte;

/** Finds all places of one needle in a piece of a file. */
const search = (
  bytes: Uint8Array,
  needle: Needle,
  report: (at: number) => boolean,
): void => {
  /** Whether capitals don't matter for a byte: never for half of a letter that isn't English. */
  const folds = needle.bytes.map(
    (_, index) =>
      needle.ignoreCase &&
      (!needle.wide || (index % 2 === 0 && needle.bytes[index + 1] === 0)),
  );
  const wanted = needle.bytes.map((byte, index) =>
    folds[index] ? lower(byte) : byte,
  );
  const [first] = wanted;
  const last = bytes.length - wanted.length;
  const capital = first >= 97 && first <= 122 ? first - 32 : first;
  const twoCases = folds[0] && capital !== first;
  /** Checks whether the needle is at a place. */
  const fits = (at: number) => {
    for (let index = 1; index < wanted.length; index += 1) {
      const byte = bytes[at + index];
      if ((folds[index] ? lower(byte) : byte) !== wanted[index]) return false;
    }
    return true;
  };
  // The browser looks for a single byte far quicker than a loop can.
  let small = bytes.indexOf(first);
  let large = twoCases ? bytes.indexOf(capital) : -1;
  while (small >= 0 || large >= 0) {
    const isSmall = small >= 0 && (large < 0 || small < large);
    const at = isSmall ? small : large;
    if (at > last) return;
    if (fits(at) && !report(at)) return;
    if (isSmall) small = bytes.indexOf(first, at + 1);
    else large = bytes.indexOf(capital, at + 1);
  }
};

/** Finds bytes in a file of any size, reading it piece by piece. */
export const findBytes = async (
  { file, needles }: { file: Blob; needles: readonly Needle[] },
  report?: Report,
): Promise<Hits> => {
  const usable = needles.filter(({ bytes }) => bytes.length);
  const overlap = Math.max(0, ...usable.map(({ bytes }) => bytes.length - 1));
  const hits: Hit[] = [];
  for (let start = 0; usable.length && start < file.size; start += STEP) {
    const bytes = new Uint8Array(
      await file.slice(start, start + STEP + overlap).arrayBuffer(),
    );
    const found: Hit[] = [];
    for (const needle of usable) {
      let count = 0;
      search(bytes, needle, (at) => {
        // What begins in the overlap belongs to the next piece.
        if (at >= STEP) return false;
        found.push({ at: start + at, length: needle.bytes.length });
        count += 1;
        return hits.length + count <= MOST_HITS;
      });
    }
    found.sort((a, b) => a.at - b.at);
    for (const hit of found) hits.push(hit);
    if (hits.length > MOST_HITS)
      return { hits: hits.slice(0, MOST_HITS), more: true };
    report?.(Math.min(start + STEP, file.size), file.size);
  }
  return { hits, more: false };
};
