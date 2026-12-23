import {
  BlobReader,
  BlobWriter,
  configure,
  ZipReader,
  type FileEntry,
  type Entry as ZipEntry,
} from "@zip.js/zip.js";

import { decodeName, type NameEncoding } from "./name-encoding";
import {
  DAMAGED_ENTRY,
  DOUBTFUL_PASSWORD,
  explainProblem,
  Problem,
} from "./problems";
import { baseName, cleanPaths, safePath, uniquePaths } from "./safe-path";
import type { Entry, MadeFile, Report } from "./types";

// This code already runs in a worker, and the site doesn't allow the ones zip.js would start.
configure({ useWebWorkers: false });

export type ZipSource = {
  file: Blob;
  encoding?: NameEncoding;
  password?: string;
};

export type ZipListing = { entries: Entry[]; comment: string };

type OpenZip = {
  /** What is in the ZIP, in its order. `raw` is what zip.js needs to read the data. */
  items: { info: Entry; raw: ZipEntry }[];
  comment: string;
};

/** Reads the table of contents of a ZIP. */
export const openZip = async ({
  file,
  encoding = "auto",
}: ZipSource): Promise<OpenZip> => {
  const reader = new ZipReader(new BlobReader(file), {
    // Names are cleaned below, and odd but readable files should open.
    strictness: "tolerant",
    filenameValidation: "tolerant",
    decodeText: (bytes, stated) =>
      /utf-?8/i.test(stated) ? undefined : decodeName(bytes, encoding),
  });
  const raws = await reader.getEntries();
  const paths = cleanPaths(
    raws.map(({ filename, directory }) => ({
      path: filename,
      folder: directory,
    })),
  );
  return {
    comment: new TextDecoder().decode(reader.comment),
    items: raws.map((raw, index) => ({
      raw,
      info: {
        index,
        path: paths[index],
        renamed:
          paths[index] !== raw.filename.replace(/\\/g, "/").replace(/\/$/, ""),
        folder: raw.directory,
        size: raw.uncompressedSize,
        packed: raw.compressedSize,
        modified: raw.lastModDate?.getTime(),
        locked: raw.encrypted,
      },
    })),
  };
};

/** Lists what is in a ZIP. */
export const listZip = async (source: ZipSource): Promise<ZipListing> => {
  const { items, comment } = await openZip(source);
  return { comment, entries: items.map(({ info }) => info) };
};

/** Tells how far work on several entries is, counted in bytes. */
export const byteReport = (total: number, report?: Report) => {
  let finished = 0;
  let last = 0;
  return {
    /** Reports the bytes of the current entry, at most 20 times a second. */
    during: (done: number) => {
      const now = Date.now();
      if (now - last < 50) return;
      last = now;
      report?.(Math.min(finished + done, total), total);
    },
    /** Counts an entry as finished. */
    add: (size: number) => {
      finished += size;
    },
  };
};

/** Whether an entry has data to read. */
const isFile = (raw: ZipEntry): raw is FileEntry => !raw.directory;

/** Reads the content of an entry into a stream and checks that it is undamaged. */
export const readInto = async (
  raw: FileEntry,
  target: WritableStream,
  password: string | undefined,
  during?: (done: number) => void,
): Promise<unknown> => {
  if (raw.encrypted && !password)
    throw new Problem("This ZIP is locked. Enter its password.");
  try {
    return await raw.getData(target, {
      password: raw.encrypted ? password : undefined,
      checkCrc32: true,
      onprogress: (done) => {
        during?.(done);
        return undefined;
      },
    });
  } catch (problem) {
    // The old encryption lets 1 of 256 wrong passwords through, and the content then looks damaged.
    if (raw.zipCrypto && explainProblem(problem) === DAMAGED_ENTRY)
      throw new Problem(DOUBTFUL_PASSWORD);
    throw problem;
  }
};

/** Keeps the chosen entries that are files. */
const chosenFiles = (
  { items }: OpenZip,
  indexes: readonly number[],
): { info: Entry; raw: FileEntry }[] => {
  const wanted = new Set(indexes);
  return items.flatMap(({ info, raw }) =>
    wanted.has(info.index) && isFile(raw) ? [{ info, raw }] : [],
  );
};

export type UnpackInput = { source: ZipSource; indexes: readonly number[] };

/** Unpacks some files of a ZIP. */
export const unpackZip = async (
  { source, indexes }: UnpackInput,
  report?: Report,
): Promise<MadeFile[]> => {
  const chosen = chosenFiles(await openZip(source), indexes);
  const progress = byteReport(
    chosen.reduce((sum, { info }) => sum + info.packed, 0),
    report,
  );
  const names = uniquePaths(chosen.map(({ info }) => baseName(info.path)));
  const made: MadeFile[] = [];
  for (const [index, { info, raw }] of chosen.entries()) {
    const writer = new BlobWriter();
    await writer.init?.();
    await readInto(raw, writer.writable, source.password, progress.during);
    progress.add(info.packed);
    made.push({ name: names[index], data: await writer.getData() });
  }
  return made;
};

/** Finds or makes the folder for a path below another one. */
export const folderAt = async (
  root: FileSystemDirectoryHandle,
  parts: readonly string[],
): Promise<FileSystemDirectoryHandle> => {
  let folder = root;
  for (const part of parts)
    folder = await folder.getDirectoryHandle(part, { create: true });
  return folder;
};

/** Makes a new folder, with a number behind its name when that is taken. */
export const newFolder = async (
  root: FileSystemDirectoryHandle,
  name: string,
): Promise<FileSystemDirectoryHandle> => {
  for (let number = 1; ; number += 1) {
    const candidate = number === 1 ? name : `${name} (${number})`;
    try {
      await root.getDirectoryHandle(candidate);
    } catch (problem) {
      if (problem instanceof DOMException && problem.name === "NotFoundError")
        return root.getDirectoryHandle(candidate, { create: true });
      // A file with this name is in the way, so try the next one.
      if (
        !(problem instanceof DOMException) ||
        problem.name !== "TypeMismatchError"
      )
        throw problem;
    }
  }
};

/** Unpacks files of a ZIP straight into a new folder on the disk, so nothing piles up in memory. */
export const unpackZipToFolder = async (
  {
    source,
    indexes,
    target,
    name,
  }: UnpackInput & { target: FileSystemDirectoryHandle; name: string },
  report?: Report,
): Promise<{ folder: string; count: number }> => {
  const zip = await openZip(source);
  const chosen = chosenFiles(zip, indexes);
  const progress = byteReport(
    chosen.reduce((sum, { info }) => sum + info.packed, 0),
    report,
  );
  // Finds a wrong password before anything is written.
  const locked = chosen.find(({ raw }) => raw.encrypted);
  if (locked) {
    if (!source.password)
      throw new Problem("This ZIP is locked. Enter its password.");
    await locked.raw.getData(new BlobWriter(), {
      password: source.password,
      checkPasswordOnly: true,
    });
  }
  const folder = await newFolder(target, safePath(name));
  const wanted = new Set(indexes);
  for (const { info } of zip.items)
    if (info.folder && wanted.has(info.index))
      await folderAt(folder, info.path.split("/"));
  for (const { info, raw } of chosen) {
    const parts = info.path.split("/");
    const place = await folderAt(folder, parts.slice(0, -1));
    const file = await place.getFileHandle(parts.at(-1)!, { create: true });
    await readInto(
      raw,
      await file.createWritable(),
      source.password,
      progress.during,
    );
    progress.add(info.packed);
  }
  return { folder: folder.name, count: chosen.length };
};
