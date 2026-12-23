import type { PlacedFile } from "./types";

/** Reads a chosen file with its place, when a whole folder was chosen. */
export const placeFile = (file: File): PlacedFile => ({
  path: file.webkitRelativePath || file.name,
  file,
});

/** Lists what is directly in a dropped folder. Browsers hand it over in portions of 100. */
const readAll = async (
  folder: FileSystemDirectoryEntry,
): Promise<FileSystemEntry[]> => {
  const reader = folder.createReader();
  const found: FileSystemEntry[] = [];
  for (;;) {
    const portion = await new Promise<FileSystemEntry[]>((resolve, reject) =>
      reader.readEntries(resolve, reject),
    );
    if (!portion.length) return found;
    found.push(...portion);
  }
};

/** Collects the files of a dropped file or folder, with all folders in it. */
const collect = async (
  entry: FileSystemEntry,
  into: PlacedFile[],
): Promise<void> => {
  if (entry.isDirectory) {
    const inside = await readAll(entry as FileSystemDirectoryEntry);
    for (const child of inside) await collect(child, into);
    return;
  }
  const file = await new Promise<File>((resolve, reject) =>
    (entry as FileSystemFileEntry).file(resolve, reject),
  );
  into.push({ path: entry.fullPath.replace(/^\//, ""), file });
};

/** Reads everything that was dropped, folders included. Call it right in the drop event, since the list is emptied afterwards. */
export const readDrop = (transfer: DataTransfer): Promise<PlacedFile[]> => {
  const entries = [...transfer.items].flatMap((item) => {
    const entry = item.kind === "file" ? item.webkitGetAsEntry() : null;
    return entry ? [entry] : [];
  });
  if (!entries.length)
    return Promise.resolve([...transfer.files].map(placeFile));
  return (async () => {
    const found: PlacedFile[] = [];
    for (const entry of entries) await collect(entry, found);
    return found;
  })();
};
