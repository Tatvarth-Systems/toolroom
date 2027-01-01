import { uniquePaths } from "./safe-path";
import type { PlacedFile } from "./types";

/** Whether two files are the same one, as far as can be told without reading them. */
const isSame = (a: File, b: File): boolean =>
  a.size === b.size && a.lastModified === b.lastModified;

/** Returns the outermost folder of a path, or nothing for a loose file. */
const topOf = (path: string): string =>
  path.slice(0, Math.max(0, path.indexOf("/")));

/**
 * Adds files to those gathered before. Adding the same file or folder again replaces it. Another file or
 * folder that only has the same name is kept beside it, with a number, so that nothing is lost.
 */
export const gatherFiles = (
  current: readonly PlacedFile[],
  added: readonly PlacedFile[],
): PlacedFile[] => {
  const byPath = new Map(current.map((entry) => [entry.path, entry]));
  const tops = new Set(current.map(({ path }) => topOf(path)).filter(Boolean));

  // A folder is the same as before if any file in it is unchanged.
  const clashing = new Map<string, boolean>();
  for (const { path, file } of added) {
    const before = topOf(path) && byPath.get(path);
    if (!before) continue;
    const top = topOf(path);
    clashing.set(
      top,
      (clashing.get(top) ?? true) && !isSame(before.file, file),
    );
  }
  const renamed = new Map<string, string>();
  for (const [top, isOther] of clashing) {
    if (!isOther) continue;
    const [name] = uniquePaths([...tops, top]).slice(-1);
    renamed.set(top, name);
    tops.add(name);
  }

  for (const entry of added) {
    const top = topOf(entry.path);
    if (top) {
      const path = (renamed.get(top) ?? top) + entry.path.slice(top.length);
      byPath.set(path, { ...entry, path });
      continue;
    }
    const before = byPath.get(entry.path);
    if (!before || isSame(before.file, entry.file)) {
      byPath.set(entry.path, entry);
      continue;
    }
    const path = uniquePaths([...byPath.keys(), entry.path]).at(-1)!;
    byPath.set(path, { ...entry, path });
  }
  return [...byPath.values()];
};
