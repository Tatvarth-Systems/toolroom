import { WORK_KEY_PREFIX } from "@/lib/storage-keys";

/** Marks a file as saved by these tools. */
const FILE_MARK = "toolroom-work";
/** Largest file that is read; a rota or chart is far smaller. */
export const MOST_BYTES = 5_000_000;

/** Reads the work a tool keeps in this browser as plain data to be checked; undefined when saving is off. */
export const loadWork = (slug: string): unknown => {
  try {
    const raw = localStorage.getItem(WORK_KEY_PREFIX + slug);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
};

/** Keeps a tool's work in this browser; false when the browser refuses. */
export const keepWork = (slug: string, work: object): boolean => {
  try {
    localStorage.setItem(WORK_KEY_PREFIX + slug, JSON.stringify(work));
    return true;
  } catch {
    return false;
  }
};

/** Deletes a tool's work from this browser. */
export const forgetWork = (slug: string) => {
  try {
    localStorage.removeItem(WORK_KEY_PREFIX + slug);
  } catch {
    // Storage blocked: nothing was kept either.
  }
};

/** Writes work as the text of a file that the same tool can open again. */
export const writeWorkFile = (slug: string, work: object): string =>
  JSON.stringify({ file: FILE_MARK, tool: slug, version: 1, work }, null, 1);

/** Reads the text of a saved file; undefined when it isn't one of this tool. */
export const readWorkFile = (slug: string, text: string): unknown => {
  try {
    const data = fields(JSON.parse(text));
    return data.file === FILE_MARK && data.tool === slug
      ? data.work
      : undefined;
  } catch {
    return undefined;
  }
};

// Saved data can be damaged or changed by hand, so tools rebuild their work from it piece by piece.

/** Treats a value as an object with unknown fields; empty when it is something else. */
export const fields = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

/** Reads a list, dropping entries that can't be used and any beyond the limit. */
export const list = <T>(
  value: unknown,
  most: number,
  read: (entry: unknown) => T | undefined,
): T[] =>
  (Array.isArray(value) ? value : [])
    .slice(0, most)
    .map(read)
    .filter((entry) => entry !== undefined);

/** Reads text up to a length. */
export const text = (value: unknown, most = 200): string =>
  typeof value === "string" ? value.slice(0, most) : "";

/** Reads a whole number within limits, or takes the fallback. */
export const whole = (
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number =>
  typeof value === "number" &&
  Number.isInteger(value) &&
  value >= min &&
  value <= max
    ? value
    : fallback;

/** Finds an id that no entry of a list has yet. */
export const freeId = (entries: readonly { id: string }[]): string =>
  String(
    entries.reduce((most, { id }) => Math.max(most, Number(id) || 0), 0) + 1,
  );
