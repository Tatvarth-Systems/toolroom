import type { HashName } from "@/tools/developer/_kit/hash-names";

/** The checksums download pages publish. */
export const CHECKSUMS = [
  "SHA-256",
  "SHA-512",
  "SHA-1",
  "MD5",
] as const satisfies readonly HashName[];

export type ChecksumName = (typeof CHECKSUMS)[number];
export type Checksums = Partial<Record<ChecksumName, string>>;

/** A published checksum, with the file it belongs to when the text says so. */
export type Expected = { hash: string; type: ChecksumName; file?: string };

export type Verdict =
  | { state: "match"; type: ChecksumName }
  | { state: "different"; type: ChecksumName }
  /** The published checksum is of a type that wasn't calculated. */
  | { state: "missing"; type: ChecksumName };

const TYPE_BY_LENGTH: Record<number, ChecksumName> = {
  32: "MD5",
  40: "SHA-1",
  64: "SHA-256",
  128: "SHA-512",
};

/** Returns the last part of a path, without the * that marks binary mode in checksum files. */
const baseName = (path: string): string =>
  path.trim().replace(/^\*/, "").split(/[/\\]/).at(-1) ?? "";

/** Reads one checksum, or a whole SHA256SUMS file in the GNU or BSD style. */
export const parseChecksums = (text: string): Expected[] =>
  text.split(/\r?\n/).flatMap((line) => {
    const match = /(?<![0-9a-z])[0-9a-f]{32,128}(?![0-9a-z])/i.exec(line);
    const type = match && TYPE_BY_LENGTH[match[0].length];
    if (!type) return [];
    // BSD style: SHA256 (file.iso) = hash. GNU style: hash  file.iso
    const file =
      /\((.+)\)\s*=/.exec(line)?.[1] ??
      line.slice(match.index + match[0].length);
    return [
      {
        hash: match[0].toLowerCase(),
        type,
        file: baseName(file) || undefined,
      },
    ];
  });

/** Compares a file's checksums with the published ones; undefined when none apply to it. */
export const judgeFile = (
  name: string,
  checksums: Checksums,
  expected: readonly Expected[],
): Verdict | undefined => {
  const values = new Set(Object.values(checksums));
  const equal = expected.find((item) => values.has(item.hash));
  if (equal) return { state: "match", type: equal.type };
  // Browsers rename repeated downloads to "file (1).iso", so an unnamed checksum counts for any file.
  const own = expected.filter((item) => !item.file || item.file === name);
  const tested = own.find((item) => checksums[item.type]);
  if (tested) return { state: "different", type: tested.type };
  return own.length ? { state: "missing", type: own[0].type } : undefined;
};

/** Writes results as a checksum file that sha256sum -c and similar commands can read. */
export const writeChecksumFile = (
  files: readonly { name: string; checksums: Checksums }[],
  type: ChecksumName,
): string =>
  files
    .filter((file) => file.checksums[type])
    .map((file) => `${file.checksums[type]}  ${file.name}\n`)
    .join("");
