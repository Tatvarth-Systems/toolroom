/** Files that belong to one archive. */
export type PartSet = {
  /** Name of the archive without its ending. */
  stem: string;
  /** All parts, the one to open first. */
  files: File[];
  /** Numbers of parts that aren't there, counted from 1. */
  missing: number[];
};

type Part = { key: string; stem: string; number: number };

/** Endings of archives, which are left out of the names of what is made from them. */
const ENDINGS =
  /\.(tar\.(gz|bz2|xz|zst|lzma|z)|t[gbx]z|tbz2|tzst|7z|rar|zip|tar|gz|bz2|xz|zst|iso|cab|cpio|deb|rpm|lzh|lha|arj|wim|z)$/i;

/** Returns the name of an archive without its ending, e.g. "photos.tar.gz" → "photos". */
export const archiveStem = (name: string): string =>
  name.replace(ENDINGS, "") || name;

/** Reads from a name which part of which archive a file is. Parts count from 1. */
const partOf = (name: string): Part => {
  const rar = /^(.+)\.part(\d+)\.rar$/i.exec(name);
  if (rar)
    return {
      key: `${rar[1]}.part.rar`,
      stem: rar[1],
      number: Number(rar[2]),
    };
  const numbered = /^(.+)\.(\d{3})$/.exec(name);
  if (numbered && Number(numbered[2]) > 0)
    return {
      key: numbered[1],
      stem: archiveStem(numbered[1]),
      number: Number(numbered[2]),
    };
  // Old sets: the first part is x.rar, the next ones are x.r00, x.r01 and so on.
  const old = /^(.+)\.r(\d{2})$/i.exec(name);
  if (old)
    return { key: `${old[1]}.rar`, stem: old[1], number: Number(old[2]) + 2 };
  // Here x.z01 is the first piece, but x.zip has to be opened.
  const zipped = /^(.+)\.z(\d{2})$/i.exec(name);
  if (zipped)
    return {
      key: `${zipped[1]}.zip`,
      stem: zipped[1],
      number: Number(zipped[2]) + 1,
    };
  return { key: name, stem: archiveStem(name), number: 1 };
};

/** Puts files that are parts of the same archive together, in the right order. */
export const groupParts = (files: readonly File[]): PartSet[] => {
  const sets = new Map<string, { stem: string; parts: Map<number, File> }>();
  for (const file of files) {
    const { key, stem, number } = partOf(file.name);
    const id = key.toLowerCase();
    const set = sets.get(id) ?? { stem, parts: new Map<number, File>() };
    // Two files with the same name from different folders are two archives.
    if (set.parts.has(number))
      sets.set(`${id}\n${sets.size}`, {
        stem,
        parts: new Map([[number, file]]),
      });
    else {
      set.parts.set(number, file);
      sets.set(id, set);
    }
  }
  return [...sets.values()].map(({ stem, parts }) => {
    const numbers = [...parts.keys()].sort((a, b) => a - b);
    const missing: number[] = [];
    for (let number = 1; number < numbers.at(-1)!; number += 1)
      if (!parts.has(number)) missing.push(number);
    return {
      stem,
      files: numbers.map((number) => parts.get(number)!),
      missing,
    };
  });
};

/** Says which parts of an archive aren't there. Empty when none are known to be missing. */
export const missingParts = ({ stem, missing }: PartSet): string =>
  missing.length
    ? `“${stem}” isn't complete: part ${missing.slice(0, 5).join(", ")}${missing.length > 5 ? " and others are" : missing.length > 1 ? " are" : " is"} missing. Add all parts together.`
    : "";
