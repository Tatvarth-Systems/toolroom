import { baseName, safeName, splitName } from "./safe-path";
import type { PlacedFile } from "./types";

/** Suggests a name for a ZIP, without the ending: the folder all files are in, the only file, or "files". */
export const suggestName = (files: readonly PlacedFile[]): string => {
  if (!files.length) return "files";
  if (files.length === 1) return splitName(baseName(files[0].path))[0];
  const [top] = files[0].path.split("/");
  return files.every(({ path }) => path.startsWith(`${top}/`)) ? top : "files";
};

/** Turns what the visitor typed into the file name of a ZIP. */
export const zipName = (typed: string, fallback: string): string =>
  `${safeName(typed.trim().replace(/\.zip$/i, "")) || fallback}.zip`;
