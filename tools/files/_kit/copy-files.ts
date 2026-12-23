import { safePath } from "./safe-path";
import type { PlacedFile, Report } from "./types";
import { folderAt, newFolder } from "./zip-read";

/** Files that are written to the disk side by side. */
const WRITERS = 8;

/** Writes files into a folder on the disk and tells how many bytes are done. */
export const writeFiles = async (
  folder: FileSystemDirectoryHandle,
  files: readonly PlacedFile[],
  onBytes: (written: number) => void,
): Promise<void> => {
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
      onBytes(written);
    }
  };
  // Small files are mostly waiting for the disk, so several are written side by side.
  await Promise.all(Array.from({ length: WRITERS }, work));
};

/** Copies files to their new places in a new folder on the disk. */
export const copyFiles = async (
  {
    files,
    folders = [],
    target,
    name,
  }: {
    files: readonly PlacedFile[];
    /** Folders to make even if they stay empty. */
    folders?: readonly string[];
    target: FileSystemDirectoryHandle;
    name: string;
  },
  report?: Report,
): Promise<{ folder: string; count: number }> => {
  const folder = await newFolder(target, safePath(name));
  for (const path of folders) await folderAt(folder, path.split("/"));
  const size = files.reduce((sum, { file }) => sum + file.size, 0);
  await writeFiles(folder, files, (written) => report?.(written, size));
  return { folder: folder.name, count: files.length };
};
