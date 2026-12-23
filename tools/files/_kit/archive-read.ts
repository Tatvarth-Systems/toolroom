import {
  explainProblem,
  NEEDS_PASSWORD,
  Problem,
  WRONG_PASSWORD,
} from "./problems";
import { baseName, cleanPaths, safePath } from "./safe-path";
import { runSevenZip, type EngineRun } from "./seven-zip";
import type { Entry, Failure, Report } from "./types";
import { archiveStem } from "./volumes";
import { byteReport, folderAt, newFolder } from "./zip-read";

export type ArchiveSource = {
  /** All parts of the archive, the one to open first. */
  files: readonly File[];
  password?: string;
  /** Set when the file is the only content of a compressed file, already unpacked. */
  loose?: boolean;
};

export type ArchiveListing = {
  entries: Entry[];
  comment: string;
  /** The kind of archive, e.g. "RAR 5". */
  kind: string;
  /** Links to other files, which can't be saved on every system. */
  links: number;
  /** Whether it is one of several parts and only that part was given. */
  alone: boolean;
  /** What to unpack from. For a .tar.gz this is the TAR inside, so that it is unpacked only once. */
  source: ArchiveSource;
};

/** Names of archive kinds where the engine's own aren't the common ones. */
const KINDS: Record<string, string> = {
  Rar: "RAR 4",
  Rar5: "RAR 5",
  "7z": "7z",
  Cab: "CAB",
  Iso: "ISO",
  Udf: "ISO",
  gzip: "GZ",
  bzip2: "BZ2",
  zstd: "ZST",
  Ar: "DEB",
  Rpm: "RPM",
  Compound: "MSI",
};

/** Kinds that hold only one file, often a TAR. */
const SINGLE = new Set(["gzip", "bzip2", "xz", "zstd", "Z", "lzma", "lzma86"]);

/** Unpacked size from which on a very high ratio stops the first look into a compressed file. */
const LARGE = 1024 ** 3;
const HIGHEST_RATIO = 500;

/** Files that are written to a folder at the same time. */
const WRITERS = 8;

type Fields = Map<string, string>;

/** Reads "name = value" lines. */
const readFields = (lines: readonly string[]): Fields => {
  const fields: Fields = new Map();
  for (const line of lines) {
    const at = line.indexOf(" =");
    if (at > 0 && !fields.has(line.slice(0, at)))
      fields.set(line.slice(0, at), line.slice(at + 3));
  }
  return fields;
};

/** Splits a technical listing into facts about the archive and about each entry. */
export const parseListing = (
  lines: readonly string[],
): { archive: Fields; entries: Fields[] } => {
  const top = lines.lastIndexOf("--");
  const start = lines.indexOf("----------");
  const archive = readFields(
    lines.slice(top + 1, start < 0 ? undefined : start),
  );
  const entries: Fields[] = [];
  let block: string[] = [];
  /** Finishes the facts about one entry. */
  const close = () => {
    if (block.length) entries.push(readFields(block));
    block = [];
  };
  if (start >= 0)
    for (const line of lines.slice(start + 1)) {
      // Totals of a set in several parts come after the last entry.
      if (/^(Warnings|Errors): \d/.test(line)) break;
      if (line === "") close();
      else block.push(line);
    }
  close();
  return { archive, entries: entries.filter((entry) => entry.size > 1) };
};

/** Reads a date such as "2026-12-24 00:07:28.08", which the engine gives in local time. */
export const readDate = (text = ""): number | undefined => {
  const parts = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d)/.exec(text);
  if (!parts) return undefined;
  const [year, month, day, hour, minute, second] = parts.slice(1).map(Number);
  return new Date(year, month - 1, day, hour, minute, second).getTime();
};

/** Gives the parts of an archive to the engine under the names it needs to find the next one. */
const inputsOf = ({ files }: ArchiveSource) =>
  files.map((file) => ({ path: file.name.replace(/\//g, "_"), data: file }));

/** Options that every command gets. Without a password the engine would stop to ask for one. */
const optionsFor = ({ password = "" }: ArchiveSource): string[] => [
  "-y",
  "-sccUTF-8",
  "-scsUTF-8",
  `-p${password}`,
];

/** The argument that names the archive. */
const nameOf = (source: ArchiveSource): string =>
  `/in/${inputsOf(source)[0].path}`;

/** Turns a command that got nowhere into a sentence for the visitor. */
const failRun = (run: EngineRun, { password }: ArchiveSource): never => {
  const text = run.errors.join("\n");
  if (/encrypted archive|wrong password/i.test(text))
    throw new Problem(password ? WRONG_PASSWORD : NEEDS_PASSWORD);
  throw new Error(text || "archive");
};

/** Whether a file is a TAR, by the sign in its first block. */
const isTar = async (data: Blob): Promise<boolean> =>
  (await data.slice(257, 262).text()) === "ustar";

/** Unpacks a compressed file that holds one file, and lists the TAR in it if it is one. */
const listSingle = async (
  source: ArchiveSource,
  kind: string,
  fields: Fields | undefined,
  report?: Report,
): Promise<ArchiveListing> => {
  const [file] = source.files;
  const packed = source.files.reduce((sum, { size }) => sum + size, 0);
  let read = 0;
  const run = await runSevenZip(
    ["x", ...optionsFor(source), "-o/out", "--", nameOf(source)],
    {
      inputs: inputsOf(source),
      limit: Math.max(LARGE, packed * HIGHEST_RATIO),
      onRead: throttled((bytes) => {
        read += bytes;
        report?.(Math.min(read, packed), packed);
      }),
    },
  );
  if (run.tooMuch)
    throw new Problem(
      "This file unpacks to so much more than it holds that it may have been made to fill up a disk. It wasn't unpacked.",
    );
  const [made] = run.files;
  if (run.code > 1 || !made) return failRun(run, source);
  const tar = await isTar(made.data);
  const name = tar
    ? `${archiveStem(file.name)}.tar`
    : safePath(fields?.get("Path") || archiveStem(file.name));
  const modified = readDate(fields?.get("Modified")) ?? file.lastModified;
  const inner: ArchiveSource = {
    files: [new File([made.data], name, { lastModified: modified })],
  };
  if (tar) {
    const listing = await listArchive(inner);
    return { ...listing, kind: `TAR.${kind}` };
  }
  return {
    entries: [
      {
        index: 0,
        path: name,
        renamed: false,
        folder: false,
        size: made.data.size,
        packed,
        modified,
        locked: false,
      },
    ],
    comment: "",
    kind,
    links: 0,
    alone: false,
    source: { ...inner, loose: true },
  };
};

/** Adds up small amounts and passes them on at most 20 times a second. */
const throttled = (pass: (bytes: number) => void) => {
  let waiting = 0;
  let last = 0;
  return (bytes: number) => {
    waiting += bytes;
    const now = Date.now();
    if (now - last < 50) return;
    last = now;
    pass(waiting);
    waiting = 0;
  };
};

/** The path of the entry that holds the content of this one, for a second name of the same file. */
const twinOf = (fields: Fields): string =>
  fields.get("Hard Link") || fields.get("Copy Link") || "";

/** Whether an entry only points to another file. */
const isLink = (fields: Fields): boolean =>
  Boolean(fields.get("Symbolic Link")) ||
  /(^| )l[r-][w-]/.test(fields.get("Attributes") ?? fields.get("Mode") ?? "");

/** Whether an entry is a folder. */
const isFolder = (fields: Fields): boolean =>
  fields.get("Folder") === "+" ||
  /^D|(^| )d[r-][w-]/.test(
    fields.get("Attributes") ?? fields.get("Mode") ?? "",
  );

/** Reads everything about an archive that the engine lists. The raw paths are needed to find the unpacked files again. */
const readContents = async (source: ArchiveSource) => {
  const run = await runSevenZip(
    ["l", "-slt", ...optionsFor(source), "--", nameOf(source)],
    { inputs: inputsOf(source) },
  );
  const { archive, entries } = parseListing(run.lines);
  // A damaged archive may still list a part of its files.
  if (run.code > 1 && !entries.length) failRun(run, source);
  const usable = entries
    .map((fields, index) => ({ fields, index }))
    .filter(({ fields }) => fields.get("Alternate Stream") !== "+");
  const kept = usable.filter(({ fields }) => !isLink(fields));
  const paths = cleanPaths(
    kept.map(({ fields }) => ({
      path: fields.get("Path") || archiveStem(source.files[0].name),
      folder: isFolder(fields),
    })),
  );
  const sizes = new Map(
    kept.map(({ fields }) => [fields.get("Path"), Number(fields.get("Size"))]),
  );
  const items = kept.map(({ fields, index }, place) => {
    const raw = fields.get("Path") ?? "";
    const folder = isFolder(fields);
    const twin = folder ? "" : twinOf(fields);
    const info: Entry = {
      index,
      path: paths[place],
      renamed: Boolean(raw) && paths[place] !== raw.replace(/\/$/, ""),
      folder,
      size: folder
        ? 0
        : (twin && sizes.get(twin)) || Number(fields.get("Size")) || 0,
      packed: Number(fields.get("Packed Size")) || 0,
      modified: readDate(fields.get("Modified")),
      locked: fields.get("Encrypted") === "+",
    };
    return { info, raw, twin };
  });
  return { archive, entries, items, links: usable.length - kept.length };
};

/** Lists what is in an archive of any kind that 7-Zip reads. */
export const listArchive = async (
  source: ArchiveSource,
  report?: Report,
): Promise<ArchiveListing> => {
  const { archive, entries, items, links } = await readContents(source);
  const type = archive.get("Type") ?? "";
  const kind = KINDS[type] ?? type.toUpperCase();
  if (SINGLE.has(type) && entries.length < 2)
    return listSingle(source, kind, entries[0], report);
  return {
    entries: items.map(({ info }) => info),
    comment: archive.get("Comment") ?? "",
    kind,
    links,
    alone: archive.get("Multivolume") === "+" && source.files.length === 1,
    source,
  };
};

/** A path in the form in which the engine writes it: without steps up, empty parts and a drive. */
const plain = (path: string): string =>
  path
    .split("/")
    .filter((part) => part && part !== "." && part !== "..")
    .join("/");

export type UnpackArchiveInput = {
  source: ArchiveSource;
  /** Positions of the wanted entries; all when left out. */
  indexes?: readonly number[];
};

export type UnpackedFile = { path: string; file: File };

export type UnpackedArchive = {
  files: UnpackedFile[];
  /** Empty and other folders that were asked for. */
  folders: string[];
  /** Files that are damaged or have another password. */
  failed: Failure[];
};

/** Reads from the engine's messages which files went wrong, and why. */
const readFailures = (errors: readonly string[]): Map<string, string> =>
  new Map(
    errors.flatMap((line) => {
      const parts = /^ERROR: ([^:]+) : (.+)$/.exec(line);
      return parts ? [[parts[2], parts[1]] as const] : [];
    }),
  );

/** Says why a file of an archive couldn't be unpacked. */
const explainFailure = (
  { locked }: Entry,
  { password }: ArchiveSource,
  reason: string | undefined,
  split: boolean,
): string => {
  if (locked && !password) return NEEDS_PASSWORD;
  if (locked && /password/i.test(reason ?? "")) return WRONG_PASSWORD;
  if (split && !/method/i.test(reason ?? ""))
    return "It is damaged, or a part of the archive is missing.";
  return explainProblem(new Error(reason ?? "crc"));
};

/** Unpacks an archive or some of its files. A damaged file doesn't stop the others. */
export const unpackArchive = async (
  { source, indexes }: UnpackArchiveInput,
  report?: Report,
): Promise<UnpackedArchive> => {
  if (source.loose)
    return {
      files: [{ path: source.files[0].name, file: source.files[0] }],
      folders: [],
      failed: [],
    };
  const { items, archive } = await readContents(source);
  const wanted = indexes && new Set(indexes);
  const chosen = items.filter(({ info }) => !wanted || wanted.has(info.index));
  const folders = chosen.flatMap(({ info }) =>
    info.folder ? [info.path] : [],
  );
  const files = chosen.filter(({ info }) => !info.folder);
  const result: UnpackedArchive = { files: [], folders, failed: [] };
  if (!files.length) return result;
  if (!source.password && files.every(({ info }) => info.locked))
    throw new Problem(NEEDS_PASSWORD);

  const all = files.length === items.filter(({ info }) => !info.folder).length;
  const progress = byteReport(
    files.reduce((sum, { info }) => sum + info.size, 0),
    report,
  );
  let written = 0;
  const run = await runSevenZip(
    [
      "x",
      ...optionsFor(source),
      "-aoa",
      "-o/out",
      // Names are compared letter by letter, so that * and ? in them mean nothing.
      ...(all ? [] : ["-spd", "-i@/in/.chosen/list.txt"]),
      "--",
      nameOf(source),
    ],
    {
      inputs: [
        ...inputsOf(source),
        ...(all
          ? []
          : [
              {
                path: ".chosen/list.txt",
                data: new Blob([
                  files.map(({ raw, twin }) => twin || raw).join("\n"),
                ]),
              },
            ]),
      ],
      onWrite: (bytes) => {
        written += bytes;
        progress.during(written);
      },
    },
  );

  // Files with the same path come out in the order in which they are listed.
  const made = new Map<string, Blob[]>();
  for (const { path, data } of run.files) {
    const same = made.get(plain(path));
    if (same) same.push(data);
    else made.set(plain(path), [data]);
  }
  const failures = readFailures(run.errors);
  const split = archive.get("Multivolume") === "+" || source.files.length > 1;
  // Every file with a wanted path comes out, so one that wasn't chosen uses up its turn as well.
  const turns = new Map<string, number>();
  const chosenIndexes = new Set(files.map(({ info }) => info.index));
  for (const { info, raw, twin } of items) {
    if (info.folder) continue;
    const place = plain(twin || raw) || info.path;
    const turn = twin ? 0 : (turns.get(place) ?? 0);
    if (!twin) turns.set(place, turn + 1);
    if (!chosenIndexes.has(info.index)) continue;
    const data = (made.get(place) ??
      // The only file of an archive without names gets one from the engine.
      (raw ? undefined : [run.files[0]?.data]))?.[turn];
    const reason = failures.get(twin || raw);
    if (data && reason === undefined && (data.size === info.size || !info.size))
      result.files.push({
        path: info.path,
        file: new File([data], baseName(info.path), {
          lastModified: info.modified,
        }),
      });
    else
      result.failed.push({
        name: info.path,
        reason: explainFailure(info, source, reason, split),
      });
  }
  // When nothing could be opened, one clear sentence is better than a list.
  if (!result.files.length) {
    const reasons = new Set(result.failed.map(({ reason }) => reason));
    if (reasons.size === 1) throw new Problem([...reasons][0]);
  }
  return result;
};

/** Unpacks files of an archive into a new folder on the disk. */
export const unpackArchiveToFolder = async (
  {
    source,
    indexes,
    target,
    name,
  }: UnpackArchiveInput & { target: FileSystemDirectoryHandle; name: string },
  report?: Report,
): Promise<{ folder: string; count: number; failed: Failure[] }> => {
  /** Unpacking is the first half of the work, writing to the disk the second. */
  const { files, folders, failed } = await unpackArchive(
    { source, indexes },
    (done, total) => report?.(done, total * 2),
  );
  const folder = await newFolder(target, safePath(name));
  for (const path of folders) await folderAt(folder, path.split("/"));
  const size = files.reduce((sum, { file }) => sum + file.size, 0);
  let written = 0;
  const waiting = [...files];
  /** Writes files until none are left. */
  const work = async () => {
    for (let next = waiting.shift(); next; next = waiting.shift()) {
      const parts = next.path.split("/");
      const place = await folderAt(folder, parts.slice(0, -1));
      const handle = await place.getFileHandle(parts.at(-1)!, { create: true });
      await next.file.stream().pipeTo(await handle.createWritable());
      written += next.file.size;
      report?.(size + written, size * 2);
    }
  };
  // Small files are mostly waiting for the disk, so several are written side by side.
  await Promise.all(Array.from({ length: WRITERS }, work));
  return { folder: folder.name, count: files.length, failed };
};
