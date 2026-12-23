import {
  listArchive,
  unpackArchive,
  type ArchiveSource,
  type UnpackArchiveInput,
} from "./archive-read";
import { explainProblem, Problem } from "./problems";
import { cleanPaths } from "./safe-path";
import { runSevenZip } from "./seven-zip";
import type { Failure, MadeFile, PlacedFile, Report } from "./types";
import { byteReport } from "./zip-read";
import { makeZip } from "./zip-write";

/** Kinds of archives that can be made. */
export const TARGETS = {
  zip: { label: "ZIP", ending: ".zip" },
  "7z": { label: "7z", ending: ".7z" },
  "tar.gz": { label: "TAR.GZ", ending: ".tar.gz" },
} as const;

export type Target = keyof typeof TARGETS;

export type PackInput = {
  files: readonly PlacedFile[];
  /** Folders to keep even if they are empty. */
  folders?: readonly string[];
  /** Name with its ending. */
  name: string;
  to: Target;
  /** Locks a ZIP or 7z. A TAR.GZ can't have a password. */
  password?: string;
};

/** Compresses a file with gzip. */
const gzip = (data: Blob): Promise<Blob> =>
  new Response(data.stream().pipeThrough(new CompressionStream("gzip"))).blob();

/** Packs files into a new ZIP, 7z or TAR.GZ. */
export const packArchive = async (
  { files, folders = [], name, to, password }: PackInput,
  report?: Report,
): Promise<MadeFile> => {
  if (to === "zip")
    return makeZip(
      {
        files,
        folders,
        name,
        compress: true,
        lock: password
          ? { password, method: "aes", hideNames: false }
          : undefined,
      },
      report,
    );
  const paths = cleanPaths([
    ...folders.map((path) => ({ path, folder: true })),
    ...files.map(({ path }) => ({ path, folder: false })),
  ]);
  const progress = byteReport(
    files.reduce((sum, { file }) => sum + file.size, 0),
    report,
  );
  let read = 0;
  const run = await runSevenZip(
    [
      "a",
      to === "7z" ? "-t7z" : "-ttar",
      "-y",
      "-sccUTF-8",
      // The names are hidden too, which 7z can do.
      ...(password && to === "7z" ? [`-p${password}`, "-mhe=on"] : []),
      "/out/made",
      "--",
      "*",
    ],
    {
      folders: paths.slice(0, folders.length),
      inputs: files.map(({ file }, index) => ({
        path: paths[folders.length + index],
        data: file,
        modified: file.lastModified,
      })),
      onRead: (bytes) => {
        read += bytes;
        progress.during(read);
      },
    },
  );
  const [made] = run.files;
  if (run.code || !made) throw new Error(run.errors.join("\n") || "pack");
  return { name, data: to === "7z" ? made.data : await gzip(made.data) };
};

/** Saves some files of an archive as a ZIP. */
export const archiveToZip = async (
  { source, indexes, name }: UnpackArchiveInput & { name: string },
  report?: Report,
): Promise<{ made: MadeFile; failed: Failure[] }> => {
  const { files, folders, failed } = await unpackArchive(
    { source, indexes },
    (done, total) => report?.(done, total * 2),
  );
  const made = await packArchive(
    { files, folders, name, to: "zip" },
    (done, total) => report?.(total + done, total * 2),
  );
  return { made, failed };
};

export type ConvertInput = {
  archives: readonly { stem: string; files: readonly File[] }[];
  /** Opens the archives that are locked. */
  password?: string;
  to: Target;
  /** Locks the new archives. */
  newPassword?: string;
};

export type ConvertResult = {
  made: MadeFile[];
  /** Archives, or files in them, that couldn't be converted. */
  failed: Failure[];
};

/** Unpacks archives and packs each of them again as another kind. One that fails doesn't stop the others. */
export const convertArchives = async (
  { archives, password, to, newPassword }: ConvertInput,
  report?: Report,
): Promise<ConvertResult> => {
  const result: ConvertResult = { made: [], failed: [] };
  const taken = new Map<string, number>();
  for (const [place, { stem, files }] of archives.entries()) {
    /** Half of the work on an archive is unpacking it, the other half is packing it. */
    const half = (which: 0 | 1) => (done: number, total: number) =>
      report?.(
        place + (which + (total ? done / total : 1)) / 2,
        archives.length,
      );
    try {
      const given: ArchiveSource = { files, password };
      const { source } = await listArchive(given);
      const content = await unpackArchive({ source }, half(0));
      if (!content.files.length && !content.folders.length)
        throw new Problem("There are no files in it.");
      const again = (taken.get(stem) ?? 0) + 1;
      taken.set(stem, again);
      result.made.push(
        await packArchive(
          {
            files: content.files,
            folders: content.folders,
            name: `${stem}${again > 1 ? ` (${again})` : ""}${TARGETS[to].ending}`,
            to,
            password: newPassword,
          },
          half(1),
        ),
      );
      for (const { name, reason } of content.failed)
        result.failed.push({ name: `${stem} › ${name}`, reason });
    } catch (problem) {
      result.failed.push({
        name: files[0].name,
        reason: explainProblem(problem),
      });
    }
  }
  return result;
};
