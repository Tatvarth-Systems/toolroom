import { downloadBlob } from "@/lib/download";

import type { MadeFile } from "./types";

type FolderPicker = (options: {
  mode: "readwrite";
  id?: string;
}) => Promise<FileSystemDirectoryHandle>;

/** Finds the browser's folder dialog, which only Chrome, Edge and similar browsers on computers have. */
const folderPicker = (): FolderPicker | undefined =>
  (window as { showDirectoryPicker?: FolderPicker }).showDirectoryPicker;

/** Whether files can be written straight into a folder. Ask in the browser only. */
export const canPickFolder = (): boolean => Boolean(folderPicker());

/** Asks for a folder to write to. Undefined when the visitor changed their mind. */
export const pickFolder = async (): Promise<
  FileSystemDirectoryHandle | undefined
> => {
  try {
    return await folderPicker()?.call(window, {
      mode: "readwrite",
      id: "toolroom-files",
    });
  } catch (problem) {
    if (problem instanceof DOMException && problem.name === "AbortError")
      return undefined;
    throw problem;
  }
};

/** Saves files one after another, with a pause that browsers need to notice each. */
export const saveEach = async (files: readonly MadeFile[]): Promise<void> => {
  for (const [index, { data, name }] of files.entries()) {
    if (index) await new Promise((resolve) => setTimeout(resolve, 250));
    downloadBlob(data, name);
  }
};
