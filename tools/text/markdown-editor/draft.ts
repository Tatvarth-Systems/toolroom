/** The editor's unfinished document, kept in this browser only while the visitor has asked for it. */
import { DRAFT_KEY_PREFIX } from "@/lib/storage-keys";

const KEY = `${DRAFT_KEY_PREFIX}markdown-editor`;

/** Reads the saved draft, or undefined when there is none or storage is blocked. */
export const readDraft = (): string | undefined => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return undefined;
    const saved: unknown = JSON.parse(raw);
    return typeof saved === "object" &&
      saved !== null &&
      "text" in saved &&
      typeof saved.text === "string"
      ? saved.text
      : undefined;
  } catch {
    return undefined;
  }
};

/** Saves the draft; returns false when the browser refuses, for example when storage is full. */
export const writeDraft = (text: string): boolean => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ text }));
    return true;
  } catch {
    return false;
  }
};

/** Deletes the saved draft. */
export const removeDraft = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Storage blocked: nothing was saved either.
  }
};
