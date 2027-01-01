import { Inflate } from "fflate";

import { decodeName } from "../_kit/name-encoding";
import { Problem } from "../_kit/problems";
import { safePath, splitName, uniquePaths } from "../_kit/safe-path";
import type { Failure, MadeFile, PlacedFile, Report } from "../_kit/types";
import { makeZip } from "../_kit/zip-write";
import {
  crcOf,
  findExtent,
  isCentral,
  isLocal,
  nextMark,
  partReader,
  readCentralName,
  readHeader,
} from "./scan";

/** Bytes that are unpacked at a time. */
const STEP = 64 * 1024;
/** A step with a damaged place gives nothing, so damaged data is read again in very small ones. */
const SMALL_STEP = 256;
const PIECE = 8 * 1024 * 1024;
/** Folder in the new ZIP for files that are only there in part. */
export const PARTIAL_FOLDER = "Incomplete files";

export type RepairResult = {
  /** The new ZIP. Undefined when nothing could be rescued. */
  made?: MadeFile;
  /** Files that are complete, checked against their checksum. */
  good: string[];
  /** Files of which only a part is there, or whose content changed. */
  partial: Failure[];
  /** Files that couldn't be rescued. */
  lost: Failure[];
  /** Files that can't be judged without a password or another program. */
  unchecked: Failure[];
  /** Whether nothing was wrong with the ZIP. */
  healthy: boolean;
};

/** Unpacks data in steps until its end, a damaged place or a size. */
const inflateSteps = async (
  data: Blob,
  most: number,
  step: number,
): Promise<{ content: Blob; failed: boolean }> => {
  const pieces: Blob[] = [];
  let waiting: Uint8Array<ArrayBuffer>[] = [];
  let waitingSize = 0;
  let size = 0;
  let failed = false;
  const inflate = new Inflate((chunk) => {
    const kept = chunk.slice(0, Math.max(0, most - size));
    size += kept.length;
    waiting.push(kept);
    waitingSize += kept.length;
    if (waitingSize < PIECE) return;
    pieces.push(new Blob(waiting));
    waiting = [];
    waitingSize = 0;
  });
  for (let at = 0; at < data.size && size < most && !failed; at += PIECE) {
    const bytes = new Uint8Array(
      await data.slice(at, at + PIECE).arrayBuffer(),
    );
    try {
      for (let place = 0; place < bytes.length && size < most; place += step)
        inflate.push(bytes.subarray(place, place + step));
    } catch {
      failed = true;
    }
  }
  return { content: new Blob([...pieces, ...waiting]), failed };
};

/** Unpacks data as far as it is readable, up to a size if that is known. */
export const inflateAsFarAsPossible = async (
  data: Blob,
  most: number,
): Promise<Blob> => {
  const quick = await inflateSteps(data, most, STEP);
  return quick.failed
    ? (await inflateSteps(data, most, SMALL_STEP)).content
    : quick.content;
};

const oldNames = new TextDecoder("ibm866");

/** Reads a stored name, whatever its alphabet. */
const readName = (bytes: Uint8Array): string =>
  decodeName(bytes, "auto") ?? oldNames.decode(bytes);

/** Goes through a damaged ZIP from the start, without its table of contents, and packs what is readable into a new one. */
export const repairZip = async (
  { file }: { file: File },
  report?: Report,
): Promise<RepairResult> => {
  const parts = partReader(file);
  const good: PlacedFile[] = [];
  const broken: (PlacedFile & { reason: string })[] = [];
  const folders: string[] = [];
  const lost: Failure[] = [];
  const unchecked: Failure[] = [];
  const seen = new Set<string>();
  const listed = new Set<string>();
  let clean = true;
  let expected = 0;

  for (let at = 0; ;) {
    report?.(at, file.size);
    const mark = await nextMark(parts, at);
    if (!mark) break;
    // Bytes between the parts of a ZIP mean that something was damaged or lost.
    if (mark.at !== expected) clean = false;
    at = mark.at + 4;
    if (isCentral(mark)) {
      const line = await readCentralName(parts, mark.at);
      if (line) {
        listed.add(readName(line.name));
        at = line.next;
      }
      expected = at;
      continue;
    }
    if (!isLocal(mark)) {
      // Only the notes at the very end follow, which hold no files.
      expected = -1;
      clean &&= listed.size > 0;
      const more = await nextMark(parts, at);
      if (more) expected = more.at;
      continue;
    }
    const header = await readHeader(parts, mark.at);
    if (!header) {
      clean = false;
      continue;
    }
    const raw = readName(header.name);
    seen.add(raw);
    const path = safePath(raw);
    if (/[/\\]$/.test(raw)) {
      folders.push(path);
      at = header.dataAt + header.packed;
      expected = at;
      continue;
    }
    const extent = header.later
      ? await findExtent(parts, header.dataAt)
      : {
          end: header.dataAt + header.packed,
          crc: header.crc,
          size: header.size,
          sure: header.dataAt + header.packed <= file.size,
        };
    const cut = extent.end > file.size || (!extent.sure && header.later);
    const packed = file.slice(header.dataAt, extent.end);
    /** Where to go on when this file is fine or can't be judged. */
    const after = extent.end + (header.later && extent.sure ? 12 : 0);

    if (header.locked || (header.method !== 0 && header.method !== 8)) {
      clean = false;
      unchecked.push({
        name: path,
        reason: header.locked
          ? "It is locked with a password, so its content can't be checked."
          : "It is packed with a rare method that can't be read here.",
      });
      at = extent.sure ? after : header.dataAt;
      expected = at;
      continue;
    }
    const content =
      header.method === 0
        ? packed
        : await inflateAsFarAsPossible(
            packed,
            extent.sure || !header.later ? extent.size : Infinity,
          );
    const whole =
      !cut &&
      content.size === extent.size &&
      (await crcOf(content)) === extent.crc;
    const placed = {
      path,
      file: new File([content], path.split("/").pop()!, {
        lastModified: Number.isNaN(header.modified)
          ? file.lastModified
          : header.modified,
      }),
    };
    if (whole) {
      good.push(placed);
      at = after;
      // The sizes behind the data take 12 to 24 bytes, depending on the program.
      const next = header.later ? await nextMark(parts, at) : undefined;
      expected = next && next.at - at <= 12 ? next.at : at;
      if (next && next.at - at <= 12) at = next.at;
      continue;
    }
    clean = false;
    if (content.size)
      broken.push({
        ...placed,
        reason: cut
          ? "The end is missing."
          : content.size < extent.size
            ? "It is readable only up to a damaged place."
            : "A part of its content changed.",
      });
    else lost.push({ name: path, reason: "Nothing readable is left of it." });
    // The stated size may be wrong, so go on right behind the header unless another file starts at the end.
    const next = cut ? undefined : await nextMark(parts, after);
    at = next && next.at - after <= 12 ? next.at : header.dataAt;
    if (header.later && !cut) at = after;
    expected = at;
  }
  report?.(file.size, file.size);

  for (const raw of listed)
    if (!seen.has(raw) && !/[/\\]$/.test(raw))
      lost.push({ name: safePath(raw), reason: "Its data isn't there." });
  if (
    !good.length &&
    !broken.length &&
    !lost.length &&
    !unchecked.length &&
    !folders.length
  )
    throw new Problem(
      "No files were found in it. It may be another kind of file with the ending .zip, or its content is gone.",
    );

  const kept = good.length + broken.length;
  return {
    made: kept
      ? await makeZip({
          files: [
            ...good,
            ...broken.map(({ path, file: content }) => ({
              path: `${PARTIAL_FOLDER}/${path}`,
              file: content,
            })),
          ],
          folders,
          name: `${splitName(file.name)[0]}-repaired.zip`,
          compress: true,
        })
      : undefined,
    good: uniquePaths(good.map(({ path }) => path)),
    partial: broken.map(({ path, reason }) => ({ name: path, reason })),
    lost,
    unchecked,
    healthy: clean && listed.size > 0 && !lost.length,
  };
};
