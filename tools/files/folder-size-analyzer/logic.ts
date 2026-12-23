import type { Tree, TreeItem } from "../_kit/tree";

export type Share = {
  /** The path of a folder with a slash at the end, or a word for a type or a year. */
  key: string;
  name: string;
  size: number;
  count: number;
  folder: boolean;
  /** Path of the file, when the row is one. */
  path?: string;
};

/** Kinds of files and their endings. */
const KINDS: Readonly<Record<string, string>> = {
  Pictures:
    "jpg jpeg png gif webp avif heic heif bmp tif tiff svg ico raw cr2 cr3 nef arw dng psd ai eps",
  Videos: "mp4 mov mkv avi wmv webm m4v mpg mpeg 3gp mts m2ts flv",
  Music: "mp3 m4a wav flac aac ogg opus wma aiff amr mid",
  Documents:
    "pdf doc docx odt rtf txt md xls xlsx ods csv ppt pptx odp key pages numbers epub",
  Archives: "zip rar 7z tar gz tgz bz2 xz zst iso dmg cab",
  Programs: "exe msi app pkg apk dll so dylib deb rpm jar",
};
const KIND_OF = new Map(
  Object.entries(KINDS).flatMap(([kind, endings]) =>
    endings.split(" ").map((ending) => [ending, kind] as const),
  ),
);

/** Returns the ending of a file name in small letters, or nothing. */
export const endingOf = (path: string): string => {
  const name = path.slice(path.lastIndexOf("/") + 1);
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
};

/** Puts the largest first. */
const bySize = (a: Share, b: Share): number =>
  b.size - a.size || b.count - a.count || a.name.localeCompare(b.name);

/** Finds a folder by its key, such as "Trip/Day 1/"; gives the top when it is gone. */
export const findFolder = (tree: Tree, key: string): Tree => {
  let node = tree;
  for (const part of key.split("/").filter(Boolean)) {
    const next = node.folders.get(part);
    if (!next) return tree;
    node = next;
  }
  return node;
};

/** Lists what is directly in a folder, largest first. */
export const folderShares = (node: Tree): Share[] =>
  [
    ...[...node.folders.values()].map(({ key, name, size, count }) => ({
      key,
      name,
      size,
      count,
      folder: true,
    })),
    ...node.files.map(({ id, path, size }) => ({
      key: `file ${id}`,
      name: path.slice(path.lastIndexOf("/") + 1),
      size,
      count: 1,
      folder: false,
      path,
    })),
  ].sort(bySize);

/** Lists the largest files, wherever they are. */
export const largestFiles = (
  items: readonly TreeItem[],
  most: number,
): Share[] =>
  [...items]
    .sort((a, b) => b.size - a.size || a.path.localeCompare(b.path))
    .slice(0, most)
    .map(({ id, path, size }) => ({
      key: `file ${id}`,
      name: path.slice(path.lastIndexOf("/") + 1),
      size,
      count: 1,
      folder: false,
      path,
    }));

/** Adds up files that have the same label. */
const addUp = (
  items: readonly TreeItem[],
  label: (item: TreeItem) => string,
): Share[] => {
  const shares = new Map<string, Share>();
  for (const item of items) {
    const name = label(item);
    const share = shares.get(name);
    if (share) {
      share.size += item.size;
      share.count += 1;
    } else
      shares.set(name, {
        key: name,
        name,
        size: item.size,
        count: 1,
        folder: false,
      });
  }
  return [...shares.values()];
};

/** Adds up files by kind, such as videos. */
export const kindShares = (items: readonly TreeItem[]): Share[] =>
  addUp(items, ({ path }) => KIND_OF.get(endingOf(path)) ?? "Other").sort(
    bySize,
  );

/** Adds up files by ending, such as .mp4. */
export const endingShares = (items: readonly TreeItem[]): Share[] =>
  addUp(items, ({ path }) => {
    const ending = endingOf(path);
    return ending ? `.${ending}` : "No ending";
  }).sort(bySize);

/** Adds up files by the year of their last change, newest first. */
export const yearShares = (items: readonly TreeItem[]): Share[] =>
  addUp(items, ({ modified }) =>
    modified ? String(new Date(modified).getFullYear()) : "Unknown",
  ).sort((a, b) => b.name.localeCompare(a.name));

/** Writes a share of a total as a percentage. */
export const percent = (size: number, total: number): string => {
  if (!total || !size) return "0%";
  const share = (size / total) * 100;
  return share < 0.1 ? "<0.1%" : `${share.toFixed(share < 10 ? 1 : 0)}%`;
};
