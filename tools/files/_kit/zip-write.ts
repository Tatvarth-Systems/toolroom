import {
  BlobReader,
  BlobWriter,
  ZipWriter,
  type FileEntry,
  type ZipWriterConstructorOptions,
} from "@zip.js/zip.js";

import { Problem } from "./problems";
import { uniquePaths } from "./safe-path";
import type { MadeFile, PlacedFile, Report } from "./types";
import { byteReport, openZip, readInto, type ZipSource } from "./zip-read";

/** How a ZIP is locked. */
export type Lock = {
  password: string;
  /** AES-256, or the old ZipCrypto that Windows opens without extra software. */
  method: "aes" | "old";
  /** Puts everything into a ZIP inside the ZIP, because names stay readable otherwise. */
  hideNames: boolean;
};

const INNER_NAME = "files.zip";

/** Files that are packed already, so trying again only takes time. */
const PACKED =
  /\.(jpe?g|png|gif|webp|avif|heic|mp4|m4v|mov|mkv|webm|avi|mp3|m4a|aac|ogg|opus|flac|zip|7z|rar|gz|tgz|bz2|xz|zst|docx|xlsx|pptx|apk|jar|epub)$/i;

/** Turns a lock into the options of zip.js. */
const lockOptions = (lock?: Lock): ZipWriterConstructorOptions =>
  lock
    ? {
        password: lock.password,
        zipCrypto: lock.method === "old",
        encryptionStrength: 3,
      }
    : {};

/** Locks a finished ZIP by putting it into another one. */
const wrap = async (zip: Blob, lock: Lock): Promise<Blob> => {
  const writer = new ZipWriter(
    new BlobWriter("application/zip"),
    lockOptions(lock),
  );
  await writer.add(INNER_NAME, new BlobReader(zip), { level: 0 });
  return writer.close();
};

export type MakeZipInput = {
  files: readonly PlacedFile[];
  /** Folders to keep even if they are empty. */
  folders?: readonly string[];
  /** Name of the ZIP. */
  name: string;
  /** Whether to make files smaller, or only put them together. */
  compress: boolean;
  lock?: Lock;
};

/** Packs files into a new ZIP, keeping their folders and dates. */
export const makeZip = async (
  { files, folders = [], name, compress, lock }: MakeZipInput,
  report?: Report,
): Promise<MadeFile> => {
  if (!files.length && !folders.length)
    throw new Problem("Add at least one file.");
  const inside = lock?.hideNames ? undefined : lock;
  const writer = new ZipWriter(
    new BlobWriter("application/zip"),
    lockOptions(inside),
  );
  const progress = byteReport(
    files.reduce((sum, { file }) => sum + file.size, 0),
    report,
  );
  for (const folder of new Set(folders))
    await writer.add(`${folder}/`, undefined, { directory: true });
  const paths = uniquePaths(files.map(({ path }) => path));
  for (const [index, { path, file }] of files.entries()) {
    await writer.add(paths[index], new BlobReader(file), {
      level: compress && !PACKED.test(path) ? 6 : 0,
      lastModDate: new Date(file.lastModified),
      onprogress: (done) => {
        progress.during(done);
        return undefined;
      },
    });
    progress.add(file.size);
  }
  const zip = await writer.close();
  return { name, data: lock?.hideNames ? await wrap(zip, lock) : zip };
};

export type RewriteInput = {
  source: ZipSource;
  name: string;
  /** Positions of the entries to keep; all when left out. */
  indexes?: readonly number[];
  /** Locks the new ZIP; without it, the new ZIP has no password. */
  lock?: Lock;
};

/** Copies a ZIP, or a part of it, with another password or none. The files in it aren't compressed again. */
export const rewriteZip = async (
  { source, name, indexes, lock }: RewriteInput,
  report?: Report,
): Promise<MadeFile> => {
  const { items } = await openZip(source);
  const wanted = indexes && new Set(indexes);
  const kept = items.filter(({ info }) => !wanted || wanted.has(info.index));
  const inside = lock?.hideNames ? undefined : lock;
  const writer = new ZipWriter(
    new BlobWriter("application/zip"),
    lockOptions(inside),
  );
  const progress = byteReport(
    kept.reduce((sum, { info }) => sum + info.packed, 0),
    report,
  );
  for (const { info, raw } of kept) {
    if (raw.directory) {
      await writer.add(`${info.path}/`, undefined, {
        directory: true,
        lastModDate: raw.lastModDate,
      });
      continue;
    }
    // The old encryption notices only 255 of 256 wrong passwords, so the content is checked too.
    if (raw.encrypted && raw.zipCrypto)
      await readInto(raw, new WritableStream(), source.password);
    if (raw.encrypted && !source.password)
      throw new Problem("This ZIP is locked. Enter its password.");
    const data = await raw.getData(new BlobWriter(), {
      passThrough: "compressed",
      password: raw.encrypted ? source.password : undefined,
      onprogress: (done) => {
        progress.during(done);
        return undefined;
      },
    });
    await writer.add(info.path, new BlobReader(data), {
      entry: raw,
      passThrough: "compressed",
      // AES archives leave the checksum out, but every other kind needs it.
      crc32: await checksumOf(raw, source.password, inside?.method === "aes"),
    });
    progress.add(info.packed);
  }
  const zip = await writer.close();
  return { name, data: lock?.hideNames ? await wrap(zip, lock) : zip };
};

/** Finds the checksum of an entry, working it out when the ZIP keeps it secret. */
const checksumOf = async (
  raw: FileEntry,
  password: string | undefined,
  staysSecret: boolean,
): Promise<number | undefined> => {
  const hidden = raw.encrypted && !raw.zipCrypto && !raw.crc32;
  // A ZIP locked with AES doesn't store it, but zip.js asks for a number.
  if (!hidden || staysSecret) return raw.crc32 ?? 0;
  const { crcStream } = await import("./crc");
  const { stream, value } = crcStream();
  await readInto(raw, stream, password);
  return value();
};
