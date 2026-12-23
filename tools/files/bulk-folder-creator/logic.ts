import { safeName } from "../_kit/safe-path";

/** Most folders made at once, against a slip such as {1-1000000}. */
export const MOST_FOLDERS = 20_000;

export type FolderPlan = {
  /** All folders, each before the ones in it. */
  folders: string[];
  /** Names that had to be changed, old and new. */
  changed: { from: string; to: string }[];
  tooMany: boolean;
};

const MONTHS = Array.from(
  { length: 12 },
  (_, month) =>
    `${String(month + 1).padStart(2, "0")} ${new Date(2026, month, 1).toLocaleDateString("en", { month: "long" })}`,
);

class TooMany extends Error {}

/** Fills in the first pair of curly brackets, then the rest: "Week {1-3}" gives three names. */
export const expandName = (name: string): string[] => {
  const found = /\{(?:(\d{1,9})\s*[-–]\s*(\d{1,9})|(months?))\}/i.exec(name);
  if (!found) return [name];
  const [whole, from, to] = found;
  let values = MONTHS;
  if (from !== undefined) {
    const [first, last] = [Number(from), Number(to)];
    const count = Math.abs(last - first) + 1;
    if (count > MOST_FOLDERS) throw new TooMany();
    const step = last < first ? -1 : 1;
    // {01-12} asks for two digits, {1-12} doesn't.
    values = Array.from({ length: count }, (_, index) =>
      String(first + index * step).padStart(
        from.startsWith("0") ? from.length : 1,
        "0",
      ),
    );
  }
  const before = name.slice(0, found.index);
  const rest = expandName(name.slice(found.index + whole.length));
  if (values.length * rest.length > MOST_FOLDERS) throw new TooMany();
  return values.flatMap((value) => rest.map((end) => before + value + end));
};

/** Reads one list and returns the paths, before they are cleaned. */
const readList = (text: string): string[][] => {
  const paths: string[][] = [];
  /** The folders around the current line, with how far each was moved in. */
  const around: { indent: number; paths: string[][] }[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    // Lines of a drawn tree count as spaces.
    const lead = /^[\s│├└─|`]*/.exec(line)![0];
    const indent = lead.replaceAll("\t", "    ").length;
    const names = line
      .slice(lead.length)
      .replace(/^[-*•]\s+/, "")
      // Cells of a spreadsheet are separated by tabs; each is a level.
      .split(/[\t/\\]+/)
      .map((name) => name.trim())
      .filter(
        (name, index) => name && !(index === 0 && /^[a-z]:$/i.test(name)),
      );
    if (!names.length) continue;
    while (around.length && around.at(-1)!.indent >= indent) around.pop();
    let made = around.at(-1)?.paths ?? [[]];
    for (const name of names) {
      const all = expandName(name);
      if (made.length * all.length + paths.length > MOST_FOLDERS)
        throw new TooMany();
      made = made.flatMap((path) => all.map((one) => [...path, one]));
    }
    around.push({ indent, paths: made });
    paths.push(...made);
  }
  return paths;
};

/** Works out all folders from a list, and puts the same subfolders into each that has none of its own. */
export const planFolders = (list: string, inside: string): FolderPlan => {
  const changed = new Map<string, string>();
  /** Every folder by its path in small letters, since systems don't tell them apart. */
  const folders = new Map<string, string>();
  const parents = new Set<string>();
  /** Adds a folder with everything around it, and returns its path. */
  const add = (parts: readonly string[]): string => {
    let path = "";
    for (const part of parts) {
      const name = safeName(part);
      if (name !== part) changed.set(part, name);
      if (!name) continue;
      if (path) parents.add(path.toLowerCase());
      const next = path ? `${path}/${name}` : name;
      const known = folders.get(next.toLowerCase());
      if (known === undefined) {
        if (folders.size >= MOST_FOLDERS) throw new TooMany();
        folders.set(next.toLowerCase(), next);
      }
      path = known ?? next;
    }
    return path;
  };
  try {
    for (const parts of readList(list)) add(parts);
    const lowest = [...folders]
      .filter(([key]) => !parents.has(key))
      .map(([, path]) => path);
    const subfolders = readList(inside);
    for (const path of lowest)
      for (const parts of subfolders) add([...path.split("/"), ...parts]);
  } catch (problem) {
    if (!(problem instanceof TooMany)) throw problem;
    return { folders: [], changed: [], tooMany: true };
  }
  return {
    folders: [...folders.values()],
    changed: [...changed].map(([from, to]) => ({ from, to })),
    tooMany: false,
  };
};
