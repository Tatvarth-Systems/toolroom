/** Names that Windows keeps for devices, with or without an ending. */
const DEVICE_NAME = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\.|$)/i;
/** Characters that can't be in a file name on Windows, and control characters. */
const FORBIDDEN = /[<>:"|?*\u0000-\u001f\u007f]/g;
/** Invisible marks that turn text around, which can make "exe.jpg" out of "gpj.exe". */
const DIRECTION_MARKS = /[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;
/** Most systems allow 255 bytes; this leaves room for a number behind the name. */
const MOST_BYTES = 240;

const encoder = new TextEncoder();

/** Splits a file name before its ending, e.g. "photo.jpg" → ["photo", ".jpg"]. */
export const splitName = (name: string): [stem: string, ending: string] => {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""];
};

/** Returns the last part of a path. */
export const baseName = (path: string): string =>
  path.slice(path.lastIndexOf("/") + 1);

/** Returns the folder part of a path, without a slash at the end. */
export const folderOf = (path: string): string =>
  path.slice(0, Math.max(0, path.lastIndexOf("/")));

/** Shortens a name that is too long for a disk, keeping its ending. */
const shorten = (name: string): string => {
  if (encoder.encode(name).length <= MOST_BYTES) return name;
  const [stem, ending] = splitName(name);
  const tail = encoder.encode(ending).length > 20 ? "" : ending;
  const room = MOST_BYTES - encoder.encode(tail).length;
  let kept = "";
  let bytes = 0;
  for (const letter of stem) {
    bytes += encoder.encode(letter).length;
    if (bytes > room) break;
    kept += letter;
  }
  return kept + tail;
};

/** Makes one file or folder name safe on every system. */
export const safeName = (name: string): string => {
  const clean = shorten(
    name
      .replace(DIRECTION_MARKS, "")
      .replace(FORBIDDEN, "_")
      .replace(/[. ]+$/, "")
      .trimStart(),
  );
  return DEVICE_NAME.test(clean) ? `_${clean}` : clean;
};

/** Makes a path safe: it can't leave its folder and every name in it is allowed everywhere. */
export const safePath = (path: string): string =>
  path
    .split(/[/\\]/)
    .filter((part) => part !== "." && part !== "..")
    .map((part, index) =>
      // The drive of a Windows path, such as C:, says nothing about the file.
      index === 0 && /^[a-z]:$/i.test(part) ? "" : safeName(part),
    )
    .filter(Boolean)
    .join("/") || "unnamed";

/** Tells files with the same path apart by adding " (2)", " (3)" and so on. Capital letters don't count as a difference. */
export const uniquePaths = (paths: readonly string[]): string[] => {
  const taken = new Set<string>();
  /** The next number to try for a path, so that thousands of equal names stay fast. */
  const next = new Map<string, number>();
  return paths.map((path) => {
    const key = path.toLowerCase();
    if (!taken.has(key)) {
      taken.add(key);
      return path;
    }
    const folder = path.slice(0, path.length - baseName(path).length);
    const [stem, ending] = splitName(baseName(path));
    for (let number = next.get(key) ?? 2; ; number += 1) {
      const candidate = `${folder}${stem} (${number})${ending}`;
      if (taken.has(candidate.toLowerCase())) continue;
      taken.add(candidate.toLowerCase());
      next.set(key, number + 1);
      return candidate;
    }
  });
};

/** Makes the paths in an archive safe and different from each other. */
export const cleanPaths = (
  entries: readonly { path: string; folder: boolean }[],
): string[] =>
  uniquePaths(
    entries.map(({ path, folder }) =>
      // Keeps a folder from taking the name of a file that is in it.
      folder ? `${safePath(path)}/` : safePath(path),
    ),
  ).map((path) => path.replace(/\/( \(\d+\))?$/, ""));

/** Whether a file was put there by macOS or Windows for its own use, such as .DS_Store. */
export const isSystemFile = (path: string): boolean =>
  /(^|\/)(__MACOSX(\/|$)|\.DS_Store$|\._[^/]*$|Thumbs\.db$|ehthumbs\.db$|desktop\.ini$)/i.test(
    path,
  );

/** Whether a file can run as a program when it is opened. Plain .js is left out, since most of it belongs to websites. */
export const isProgram = (path: string): boolean =>
  /\.(exe|msi|msix|bat|cmd|com|scr|pif|cpl|vbs|vbe|jse|wsf|wsh|hta|ps1|lnk|reg|jar|apk|app|dmg|pkg|command|docm|xlsm|pptm)$/i.test(
    path,
  );
