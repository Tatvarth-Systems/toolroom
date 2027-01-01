import { baseName, folderOf, splitName } from "../_kit/safe-path";

export type CheckOptions = {
  windows: boolean;
  /** OneDrive and SharePoint, which follow the same rules. */
  onedrive: boolean;
  /** Where the files will go on Windows, e.g. "C:\Users\Asha\Documents". Its length counts. */
  windowsPlace: string;
  /** The folder in OneDrive or in the library, e.g. "Projects/2026". */
  onedrivePlace: string;
  /** What stands in for a character that isn't allowed. */
  replacement: "_" | "-" | "";
};

export type ProblemKind =
  | "characters"
  | "reserved"
  | "edges"
  | "long-name"
  | "long-path"
  | "clash"
  | "warning";

export type NameProblem = { kind: ProblemKind; text: string };

export type Checked = {
  path: string;
  folder: boolean;
  problems: NameProblem[];
  /** The path after all corrections. */
  fixed: string;
};

export type CheckReport = {
  files: number;
  folders: number;
  /** Files and folders with something to say about them. */
  found: Checked[];
  /** New path of every file, by its old one. */
  renamed: Map<string, string>;
  /** Files whose path stays too long even with a short name. */
  unsolved: number;
};

export const PROBLEM_NAMES: Readonly<Record<ProblemKind, string>> = {
  characters: "Characters",
  reserved: "Reserved name",
  edges: "Space or dot at the edge",
  "long-name": "Name too long",
  "long-path": "Path too long",
  clash: "Same name twice",
  warning: "Worth a look",
};

/** Windows counts 260 characters including one that marks the end. */
export const WINDOWS_PATH = 259;
export const ONEDRIVE_PATH = 400;
const LONGEST_NAME = 255;
/** A name that would become shorter than this no longer says what a file is. */
const SHORTEST_STEM = 12;

const FORBIDDEN = /["*:<>?/\\|]/g;
const CONTROL = /[\u0000-\u001f]/g;
/** Marks that can't be seen but turn text around or make two names look alike. */
const INVISIBLE = /[\u200b\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/g;
const WINDOWS_DEVICE = /^(con|prn|aux|nul|(com|lpt)[1-9¹²³])(\.|$)/i;
const ONEDRIVE_NAME = /^(\.lock|con|prn|aux|nul|(com|lpt)[0-9]|desktop\.ini)$/i;

/** Lists what is wrong with one file or folder name by itself. */
export const nameProblems = (
  name: string,
  { windows, onedrive, onedrivePlace }: CheckOptions,
  { folder, top }: { folder: boolean; top: boolean },
): NameProblem[] => {
  const problems: NameProblem[] = [];
  /** Adds a problem. */
  const add = (kind: ProblemKind, text: string) =>
    problems.push({ kind, text });

  const bad = [...new Set(name.match(FORBIDDEN))];
  if (bad.length)
    add(
      "characters",
      `${bad.join(" ")} ${bad.length > 1 ? "aren't" : "isn't"} allowed`,
    );
  if (windows && name.search(CONTROL) >= 0)
    add("characters", "A line break or another control character is in it");
  if (
    (windows && WINDOWS_DEVICE.test(name)) ||
    (onedrive && ONEDRIVE_NAME.test(name))
  )
    add("reserved", "The system keeps this name for itself");
  if (onedrive) {
    if (/_vti_/i.test(name))
      add("reserved", "_vti_ can't be in a name in OneDrive or SharePoint");
    if (name.startsWith("~$"))
      add(
        "reserved",
        "~$ marks a temporary file that Office makes while a document is open",
      );
    if (top && !onedrivePlace.trim() && /^forms$/i.test(name))
      add("reserved", "Can't be used at the top of a SharePoint library");
    if (folder && /^[゛ဧ]/.test(name))
      add("characters", `A folder can't start with ${name[0]}`);
  }
  if (onedrive && /^\s/.test(name)) add("edges", "Starts with a space");
  if (/\s$/.test(name)) add("edges", "Ends with a space");
  if (windows && /\.$/.test(name)) add("edges", "Ends with a dot");
  if ((windows || onedrive) && name.length > LONGEST_NAME)
    add("long-name", `${name.length} characters, ${LONGEST_NAME} are allowed`);
  if (name.search(INVISIBLE) >= 0)
    add("warning", "Has characters that can't be seen");
  if (onedrive && /[#%]/.test(name))
    add("warning", "Some organisations don't allow # and % in OneDrive yet");
  if (onedrive && !folder && /\.tmp$/i.test(name))
    add("warning", "OneDrive doesn't sync .tmp files");
  return problems;
};

/** Shortens a name by its middle part, keeping its ending. */
const cut = (name: string, most: number): string => {
  if (name.length <= most) return name;
  const [stem, ending] = splitName(name);
  // Whole letters only, so that no emoji is cut in half.
  let kept = "";
  for (const letter of stem) {
    if (kept.length + letter.length > most - ending.length) break;
    kept += letter;
  }
  return `${kept.trimEnd()}${ending}`;
};

/** Corrects one name so that `nameProblems` finds nothing but warnings about # and %. */
export const fixName = (
  name: string,
  options: CheckOptions,
  place: { folder: boolean; top: boolean },
): string => {
  const problems = nameProblems(name, options, place);
  if (!problems.length) return name;
  let fixed = name
    .replace(INVISIBLE, "")
    .replace(FORBIDDEN, options.replacement)
    .replace(CONTROL, " ");
  if (options.onedrive)
    fixed = fixed
      .replace(/^(~\$)+/, "")
      .replace(/_vti_/gi, "vti")
      .replace(/^[゛ဧ]+/, "");
  fixed = fixed.trim();
  if (options.windows) fixed = fixed.replace(/[.\s]+$/, "");
  const [stem, ending] = splitName(fixed);
  // Spaces before the ending are left when characters in front of it were removed.
  fixed = `${stem.trimEnd()}${ending}` || "unnamed";
  if (options.windows) fixed = cut(fixed, LONGEST_NAME);
  const left = nameProblems(fixed, options, place);
  return left.some(({ kind }) => kind === "reserved") ? `_${fixed}` : fixed;
};

/** Counts the characters of a place on the disk with the separator behind it. */
const placeLength = (place: string): number => {
  const clean = place.trim().replace(/[/\\]+$/, "");
  return clean ? clean.length + 1 : 0;
};

/** Reads pasted paths, one per line, with slashes of either kind. */
export const readPaths = (
  text: string,
): { path: string; folder: boolean }[] => {
  const seen = new Set<string>();
  return text.split(/\r?\n/).flatMap((line) => {
    // Windows puts quotes around paths that are copied from Explorer.
    const raw = line.replace(/^\s*"(.*)"\s*$/, "$1");
    // Spaces at the end stay, since they are one of the problems to find.
    const path = (raw.includes("\\") ? raw.replaceAll("\\", "/") : raw).replace(
      /^\/+/,
      "",
    );
    const clean = path.replace(/\/{2,}/g, "/").replace(/\/$/, "");
    if (!clean.trim() || seen.has(clean)) return [];
    seen.add(clean);
    return [{ path: clean, folder: path.endsWith("/") }];
  });
};

/** Checks the names and paths of files, and works out names that are allowed. */
export const checkNames = (
  entries: readonly { path: string; folder?: boolean }[],
  options: CheckOptions,
): CheckReport => {
  /** The drive of a full Windows path isn't a name. */
  const isDrive = (path: string) => /^[a-z]:$/i.test(path);
  const folders = new Set<string>();
  const files: string[] = [];
  for (const { path, folder } of entries) {
    const parts = path.split("/");
    for (let depth = 1; depth < parts.length; depth += 1)
      folders.add(parts.slice(0, depth).join("/"));
    if (folder) folders.add(path);
    else files.push(path);
  }

  const places = new Map<string, string>([["", ""]]);
  /** New paths in small letters, with the old path that has each. */
  const taken = new Map<string, string>();
  const found: Checked[] = [];
  const renamed = new Map<string, string>();
  let unsolved = 0;

  /** Finds a name that nothing else in the folder has. */
  const claim = (folder: string, name: string, path: string): string => {
    const [stem, ending] = splitName(name);
    for (let number = 1; ; number += 1) {
      const candidate = number === 1 ? name : `${stem} (${number})${ending}`;
      const whole = folder ? `${folder}/${candidate}` : candidate;
      if (taken.has(whole.toLowerCase())) continue;
      taken.set(whole.toLowerCase(), path);
      return whole;
    }
  };

  /** Checks one file or folder whose parent folder is done already. */
  const check = (path: string, folder: boolean, problems: NameProblem[]) => {
    if (folder && isDrive(path)) {
      places.set(path, path);
      return;
    }
    const name = baseName(path);
    const place = { folder, top: !path.includes("/") };
    const parent = places.get(folderOf(path)) ?? "";
    let better = problems.length ? fixName(name, options, place) : name;

    const twin = taken.get(
      (parent ? `${parent}/${better}` : better).toLowerCase(),
    );
    if (
      twin !== undefined &&
      baseName(twin).toLowerCase() === name.toLowerCase()
    )
      problems.push({
        kind: "clash",
        text: `“${baseName(twin)}” only differs in capital letters, which counts as the same name`,
      });

    // A path that starts with a drive is complete, so nothing comes before it.
    const drive = isDrive(path.split("/")[0]);
    const limits = [
      options.windows && {
        name: "Windows",
        most: WINDOWS_PATH,
        before: drive ? 0 : placeLength(options.windowsPlace),
      },
      options.onedrive &&
        !drive && {
          name: "OneDrive",
          most: ONEDRIVE_PATH,
          before: placeLength(options.onedrivePlace),
        },
    ].filter((limit) => limit !== false);
    let fixed = "";
    if (!folder) {
      for (const { name: system, most, before } of limits) {
        const length = before + path.length;
        if (length > most)
          problems.push({
            kind: "long-path",
            text: `The path has ${length} characters, ${system} allows ${most}`,
          });
      }
      const room = Math.min(
        ...limits.map(({ most, before }) => most - before),
        Infinity,
      );
      const ending = splitName(better)[1];
      const space = room - (parent ? parent.length + 1 : 0);
      if (better.length > space && space - ending.length >= SHORTEST_STEM)
        better = cut(better, space);
      // A number behind a taken name may need more room, so the check comes last.
      fixed = claim(parent, better, path);
      if (fixed.length > room) unsolved += 1;
      renamed.set(path, fixed);
    } else {
      fixed = claim(parent, better, path);
      places.set(path, fixed);
    }
    if (problems.length) found.push({ path, folder, problems, fixed });
  };

  /** Checks names in an order in which good ones keep their name. */
  const checkAll = (paths: readonly string[], folder: boolean) => {
    const judged = paths.map((path) => ({
      path,
      problems: nameProblems(baseName(path), options, {
        folder,
        top: !path.includes("/"),
      }),
    }));
    for (const { path, problems } of [
      ...judged.filter(({ problems }) => !problems.length),
      ...judged.filter(({ problems }) => problems.length),
    ])
      check(path, folder, problems);
  };

  // Folders from the top down, since the new path of a folder depends on the ones above.
  const levels = new Map<number, string[]>();
  for (const folder of folders) {
    const depth = folder.split("/").length;
    const level = levels.get(depth);
    if (level) level.push(folder);
    else levels.set(depth, [folder]);
  }
  for (const depth of [...levels.keys()].sort((a, b) => a - b))
    checkAll(levels.get(depth)!, true);
  checkAll(files, false);

  const order = new Intl.Collator("en", { numeric: true });
  found.sort((a, b) => order.compare(a.path, b.path));
  return {
    files: files.length,
    folders: [...folders].filter((path) => !isDrive(path)).length,
    found,
    renamed,
    unsolved,
  };
};

/** Counts how many files and folders have each kind of problem. */
export const countKinds = (
  found: readonly Checked[],
): { kind: ProblemKind; count: number }[] => {
  const counts = new Map<ProblemKind, number>();
  for (const { problems } of found)
    for (const kind of new Set(problems.map((problem) => problem.kind)))
      counts.set(kind, (counts.get(kind) ?? 0) + 1);
  return (Object.keys(PROBLEM_NAMES) as ProblemKind[]).flatMap((kind) => {
    const count = counts.get(kind);
    return count ? [{ kind, count }] : [];
  });
};

/** Whether something keeps the file from being stored, as opposed to a warning. */
export const isBlocked = ({ problems }: Checked): boolean =>
  problems.some(({ kind }) => kind !== "warning");
