import type { Report } from "./types";

/** Bytes read at a time, so that large files never have to fit into memory. */
export const CHUNK = 4 * 1024 * 1024;

/** Compares two pieces of the same length, four bytes at a time. */
export const sameBytes = (a: Uint8Array, b: Uint8Array): boolean => {
  const words = a.length >> 2;
  const left = new Uint32Array(a.buffer, a.byteOffset, words);
  const right = new Uint32Array(b.buffer, b.byteOffset, words);
  for (let index = 0; index < words; index += 1)
    if (left[index] !== right[index]) return false;
  for (let index = words * 4; index < a.length; index += 1)
    if (a[index] !== b[index]) return false;
  return true;
};

/** Reads a part of a file, and fails when the file has shrunk since it was chosen. */
export const readPart = async (
  file: Blob,
  start: number,
  end: number,
): Promise<Uint8Array> => {
  const bytes = new Uint8Array(await file.slice(start, end).arrayBuffer());
  if (bytes.length !== end - start)
    throw new Error("The file could not be read");
  return bytes;
};

/** Whether two files have the same content. Stops at the first difference. */
export const equalFiles = async (
  a: Blob,
  b: Blob,
  onBytes?: (done: number) => void,
): Promise<boolean> => {
  if (a.size !== b.size) return false;
  // Different files mostly differ early, so the first piece is small.
  for (let start = 0, end = 0; start < a.size; start = end) {
    end = Math.min(a.size, start + (start ? CHUNK : 64 * 1024));
    const [left, right] = await Promise.all([
      readPart(a, start, end),
      readPart(b, start, end),
    ]);
    if (!sameBytes(left, right)) return false;
    onBytes?.(end);
  }
  return true;
};

/** Passes on progress at most 20 times a second. */
export const calmReport = (report?: Report): Report => {
  let last = 0;
  return (done, total) => {
    if (Date.now() - last < 50) return;
    last = Date.now();
    report?.(done, total);
  };
};
