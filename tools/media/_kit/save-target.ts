import type { MadeMedia } from "./types";

/** From this size on, results go straight to disk where the browser can do that. */
const LARGE = 700 * 1024 * 1024;

type SavePicker = (options: {
  suggestedName: string;
}) => Promise<FileSystemFileHandle>;

/** Finds the browser's save dialog, which only Chrome, Edge and similar browsers on computers have. */
const savePicker = (): SavePicker | undefined =>
  (window as { showSaveFilePicker?: SavePicker }).showSaveFilePicker;

/**
 * For large videos, asks where to save before the work starts, so that the result needn't fit into memory.
 * Gives null when the visitor closed the dialog.
 */
export const pickLargeTarget = async (
  expected: number,
  name: string,
): Promise<FileSystemFileHandle | undefined | null> => {
  const picker = savePicker();
  if (expected < LARGE || !picker) return undefined;
  try {
    return await picker.call(window, { suggestedName: name });
  } catch (problem) {
    if (problem instanceof DOMException && problem.name === "AbortError")
      return null;
    throw problem;
  }
};

/** Makes sure that files with the same name don't replace each other in a ZIP. */
export const separateNames = (files: readonly MadeMedia[]): string[] => {
  const used = new Set<string>();
  return files.map(({ name }) => {
    const [, stem, ending] = /^(.*?)(\.[^.]*)?$/.exec(name) ?? [];
    let free = name;
    for (let turn = 2; used.has(free.toLowerCase()); turn += 1)
      free = `${stem} (${turn})${ending ?? ""}`;
    used.add(free.toLowerCase());
    return free;
  });
};
