/** Three digits count to 999, and more parts than that help nobody. */
export const MOST_PARTS = 999;

export type Part = { name: string; start: number; end: number };

/** Names a part the way 7-Zip and similar programs do, e.g. "film.mp4.001". */
export const partName = (name: string, number: number): string =>
  `${name}.${String(number).padStart(3, "0")}`;

/** Divides a file into parts of a size; the last one takes what is left. */
export const planParts = (
  name: string,
  size: number,
  partSize: number,
): Part[] =>
  Array.from({ length: Math.ceil(size / partSize) }, (_, index) => ({
    name: partName(name, index + 1),
    start: index * partSize,
    end: Math.min(size, (index + 1) * partSize),
  }));

/** Reads a number of megabytes that was typed, and returns bytes. One MB is a million, so that parts stay below every limit. */
export const readMegabytes = (text: string): number | undefined => {
  const value = Number(text.trim().replace(",", "."));
  return text.trim() && value > 0 && Number.isFinite(value)
    ? Math.max(1, Math.floor(value * 1_000_000))
    : undefined;
};

/** What a small file beside the parts says about the whole, so that joining can be checked. */
export type Note = { name: string; size: number; crc: string };

/** Writes the note. Its lines are easy to read for people and programs. */
export const writeNote = ({ name, size, crc }: Note): string =>
  `filename=${name}\r\nsize=${size}\r\ncrc32=${crc}\r\n`;

/** Reads a note; undefined when the text is something else. */
export const readNote = (text: string): Note | undefined => {
  /** Finds the value of a line. */
  const value = (key: string) =>
    new RegExp(`^${key}\\s*=\\s*(.+?)\\s*$`, "im").exec(text)?.[1];
  const [name, size, crc] = [value("filename"), value("size"), value("crc32")];
  return name &&
    size &&
    /^\d+$/.test(size) &&
    crc &&
    /^[0-9a-f]{1,8}$/i.test(crc)
    ? { name, size: Number(size), crc: crc.toUpperCase().padStart(8, "0") }
    : undefined;
};

/** Quotes a file name for a command line on macOS and Linux. */
const quote = (name: string): string => `'${name.replaceAll("'", "'\\''")}'`;

/** Longest line that the Windows command prompt takes. */
const LONGEST_COMMAND = 8000;

/** Writes the commands that join the parts without any tool. Very many parts are too much for Windows. */
export const joinCommands = (
  name: string,
  parts: readonly Part[],
): { windows?: string; unix: string } => {
  // Every part is named, since a pattern would follow the order on the disk and could catch other files.
  const windows = `copy /b ${parts.map((part) => `"${part.name}"`).join("+")} "${name}"`;
  return {
    windows: windows.length <= LONGEST_COMMAND ? windows : undefined,
    unix: `cat ${quote(name)}.[0-9][0-9][0-9] > ${quote(name)}`,
  };
};
