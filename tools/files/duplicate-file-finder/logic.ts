import { baseName, folderOf, splitName } from "../_kit/safe-path";
import type { Failure, PlacedFile } from "../_kit/types";

export type FoundDuplicates = {
  /** Files with the same content, by their place in the list. */
  groups: number[][];
  /** Files with nothing in them, which all look alike and are left out. */
  empty: number;
  failed: Failure[];
};

export type KeepRule = "name" | "oldest" | "newest" | "first";

export type Group = {
  /** The first member, which no other group has. */
  id: number;
  /** All members, the one to keep first. */
  members: number[];
  size: number;
  /** Bytes that the copies take up. */
  wasted: number;
};

/** What systems and browsers add to the name of a copy: "(1)", "copy", "Copy of", "- Copy (2)". */
const COPY_MARK =
  /(\s\(\d+\)|\(\d+\)|[ _-]+copy(\s?\(?\d+\)?)?)$|^copy (\(\d+\) )?of /i;

const names = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

/** Whether a name looks like the one of a copy. */
export const looksLikeCopy = (path: string): boolean =>
  COPY_MARK.test(splitName(baseName(path))[0]);

/** Puts the file that should stay first. */
const compareBy =
  (files: readonly PlacedFile[], rule: KeepRule) =>
  (a: number, b: number): number => {
    const [left, right] = [files[a], files[b]];
    const byPath = names.compare(left.path, right.path) || a - b;
    const byAge = left.file.lastModified - right.file.lastModified;
    if (rule === "oldest") return byAge || byPath;
    if (rule === "newest") return -byAge || byPath;
    if (rule === "first") return byPath;
    return (
      Number(looksLikeCopy(left.path)) - Number(looksLikeCopy(right.path)) ||
      byAge ||
      byPath
    );
  };

/** Sorts groups by the space they waste and decides which file of each stays. */
export const arrangeGroups = (
  files: readonly PlacedFile[],
  found: readonly (readonly number[])[],
  rule: KeepRule,
  /** Files the visitor chose to keep, by group. */
  chosen: ReadonlyMap<number, number>,
): Group[] =>
  found
    .map((group) => {
      const id = Math.min(...group);
      const members = [...group].sort(compareBy(files, rule));
      const kept = chosen.get(id);
      if (kept !== undefined)
        members.sort((a, b) => Number(b === kept) - Number(a === kept));
      const { size } = files[members[0]].file;
      return { id, members, size, wasted: size * (members.length - 1) };
    })
    .sort((a, b) => b.wasted - a.wasted || a.id - b.id);

/** Lists the files that remain when all copies are left out. */
export const withoutCopies = (
  files: readonly PlacedFile[],
  groups: readonly Group[],
): PlacedFile[] => {
  const copies = new Set(groups.flatMap(({ members }) => members.slice(1)));
  return files.filter((_, index) => !copies.has(index));
};

/** Writes the groups as rows for a spreadsheet. */
export const groupRows = (
  files: readonly PlacedFile[],
  groups: readonly Group[],
): string[][] => [
  ["Group", "Keep or copy", "Name", "Folder", "Bytes", "Changed"],
  ...groups.flatMap(({ members }, group) =>
    members.map((index, place) => {
      const { path, file } = files[index];
      return [
        String(group + 1),
        place ? "Copy" : "Keep",
        baseName(path),
        folderOf(path),
        String(file.size),
        new Date(file.lastModified).toLocaleString("sv-SE"),
      ];
    }),
  ),
];
