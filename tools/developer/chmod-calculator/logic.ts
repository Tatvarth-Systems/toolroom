import { failure, success, type Result } from "../_kit/result";

export const PEOPLE = [
  { id: "owner", label: "Owner", letter: "u", shift: 6, special: 0o4000 },
  { id: "group", label: "Group", letter: "g", shift: 3, special: 0o2000 },
  { id: "others", label: "Others", letter: "o", shift: 0, special: 0o1000 },
] as const;

export const RIGHTS = [
  { label: "Read", letter: "r", bit: 4 },
  { label: "Write", letter: "w", bit: 2 },
  { label: "Execute", letter: "x", bit: 1 },
] as const;

export const SPECIALS = [
  { bit: 0o4000, label: "Setuid", hint: "A program runs as its owner" },
  {
    bit: 0o2000,
    label: "Setgid",
    hint: "New files in a folder keep its group",
  },
  {
    bit: 0o1000,
    label: "Sticky",
    hint: "In a folder, people delete only their own files",
  },
] as const;

export const PRESETS = [
  { mode: 0o644, label: "Web file or document" },
  { mode: 0o755, label: "Folder or script" },
  { mode: 0o600, label: "Private file or SSH key" },
  { mode: 0o700, label: "Private folder, such as .ssh" },
  { mode: 0o640, label: "Config the group may read" },
  { mode: 0o2775, label: "Folder shared by a group" },
  { mode: 0o1777, label: "Public drop folder, such as /tmp" },
] as const;

/** Writes a mode as digits, with a fourth one only when a special bit is set. */
export const toOctal = (mode: number): string =>
  mode.toString(8).padStart(3, "0");

/** Writes a mode the way ls shows it, without the first letter. */
export const toSymbolic = (mode: number): string =>
  PEOPLE.map(({ shift, special, id }) => {
    const bits = mode >> shift;
    const on = Boolean(mode & special);
    const [set, unset] = id === "others" ? "tT" : "sS";
    const execute = bits & 1 ? (on ? set : "x") : on ? unset : "-";
    return `${bits & 4 ? "r" : "-"}${bits & 2 ? "w" : "-"}${execute}`;
  }).join("");

/** Writes a mode as chmod's letter form, such as u=rw,g=r,o=r. */
export const toAssignment = (mode: number): string =>
  PEOPLE.map(({ letter, shift, special, id }) => {
    const rights = RIGHTS.filter(({ bit }) => (mode >> shift) & bit)
      .map((right) => right.letter)
      .join("");
    const extra = mode & special ? (id === "others" ? "t" : "s") : "";
    return `${letter}=${rights}${extra}`;
  }).join(",");

/** Applies one part of a letter form, such as go-w, to a mode. */
const applyClause = (
  mode: number,
  clause: string,
  folder: boolean,
): number | undefined => {
  const found = /^([ugoa]*)((?:[-+=][rwxXst]*)+)$/.exec(clause);
  if (!found) return undefined;
  const who = !found[1] || found[1].includes("a") ? "ugo" : found[1];
  let next = mode;
  for (const [, action, letters] of found[2].matchAll(/([-+=])([rwxXst]*)/g)) {
    let bits = 0;
    let all = 0;
    for (const { letter, shift, special, id } of PEOPLE) {
      if (!who.includes(letter)) continue;
      all |= (7 << shift) | special;
      for (const right of RIGHTS)
        if (letters.includes(right.letter)) bits |= right.bit << shift;
      // X gives execute to folders, and to files only where somebody has it already.
      if (letters.includes("X") && (folder || next & 0o111)) bits |= 1 << shift;
      if (letters.includes("s") && id !== "others") bits |= special;
    }
    if (letters.includes("t") && (!found[1] || /[ao]/.test(found[1])))
      bits |= 0o1000;
    next =
      action === "+"
        ? next | bits
        : action === "-"
          ? next & ~bits
          : (next & ~all) | bits;
  }
  return next;
};

/** Reads digits, the text ls shows, or chmod letters; letters such as +x change the mode given. */
export const readMode = (
  input: string,
  current: number,
  folder = false,
): Result<number> => {
  const text = input
    .trim()
    // -R is an option of the command, while -x takes a right away.
    .replace(/^chmod\s+(?:-(?![rwxXst]+\s)\S+\s+)*/, "")
    .split(/\s+/)[0];
  if (/^(?:0o)?[0-7]{1,5}$/.test(text)) {
    const mode = parseInt(text.replace("0o", ""), 8);
    if (mode <= 0o7777) return success(mode);
  }
  if (/^\d+$/.test(text))
    return failure(
      "Each digit goes from 0 to 7, and there are three or four of them.",
    );
  // A type letter in front, and a sign for extra rules at the end, come from ls.
  const listed =
    /^[-dlbcps]?([-r][-w][-xsS])([-r][-w][-xsS])([-r][-w][-xtT])[@+.]?$/.exec(
      text,
    );
  if (listed)
    return success(
      PEOPLE.reduce((mode, { shift, special }, index) => {
        const [r, w, x] = listed[index + 1];
        const bits =
          (r === "r" ? 4 : 0) | (w === "w" ? 2 : 0) | (/[xst]/.test(x) ? 1 : 0);
        return mode | (bits << shift) | (/[sStT]/.test(x) ? special : 0);
      }, 0),
    );
  let mode: number | undefined = current;
  for (const clause of text.split(","))
    mode = mode === undefined ? undefined : applyClause(mode, clause, folder);
  return mode === undefined
    ? failure("Write it like 755, rwxr-xr-x or u=rwx,go=rx.")
    : success(mode);
};

/** Says in words what one kind of person may do. */
export const describeRights = (
  mode: number,
  shift: number,
  folder: boolean,
): string => {
  const bits = (mode >> shift) & 7;
  if (folder) {
    const open = bits & 1;
    if (!open)
      return bits & 4
        ? "Can see the names of files, but not open them"
        : "No access";
    return [
      bits & 4
        ? "Can list and open files"
        : "Can open files whose name they know",
      bits & 2 && "add and delete them",
    ]
      .filter(Boolean)
      .join(", and ");
  }
  const words = [
    bits & 4 && "read",
    bits & 2 && "change",
    bits & 1 && "run",
  ].filter(Boolean);
  return words.length
    ? `Can ${words.join(", ").replace(/, ([^,]*)$/, " and $1")}`
    : "No access";
};

/** Lists what is risky or useless about a mode. */
export const findWarnings = (mode: number, folder: boolean): string[] => {
  const notes: string[] = [];
  if (mode & 2 && !(folder && mode & 0o1000))
    notes.push(
      `Everybody on this computer can change ${folder ? "what is in this folder" : "this file"}. A web server or another account that is broken into can too. Give the right owner or group access instead.`,
    );
  if (!folder && mode & 0o4000 && mode & 0o111)
    notes.push(
      "This program runs with the rights of its owner, whoever starts it. If the owner is root, a mistake in it opens the whole computer.",
    );
  if (!folder && mode & 0o1000)
    notes.push("The sticky bit has no effect on files in Linux.");
  if (folder && [6, 3, 0].some((shift) => ((mode >> shift) & 5) === 4))
    notes.push(
      "A folder needs execute as well as read, or nobody can open what is in it.",
    );
  if (((mode >> 6) & 7) < (mode & 7))
    notes.push("Others can do more than the owner, which is rarely intended.");
  return notes;
};

/** Reads a umask and returns the modes that new files and folders get. */
export const applyUmask = (
  text: string,
): { file: number; folder: number } | undefined => {
  if (!/^0?[0-7]{1,3}$/.test(text.trim())) return undefined;
  const mask = parseInt(text, 8);
  return { file: 0o666 & ~mask, folder: 0o777 & ~mask };
};
