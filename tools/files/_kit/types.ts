import type { Report } from "@/tools/pdf/_kit/document";

export type { Report };

/** A file with its place in a folder, e.g. "Trip/Day 1/photo.jpg". */
export type PlacedFile = { path: string; file: File };

/** A finished file that can be saved. */
export type MadeFile = { name: string; data: Blob };

/** One file or folder inside an archive. */
export type Entry = {
  /** Its position in the archive, which stays the same however names are read. */
  index: number;
  /** Where it goes when unpacked, cleaned by `safePaths`. */
  path: string;
  /** Whether the name in the archive had to be changed to be safe. */
  renamed: boolean;
  folder: boolean;
  /** Bytes when unpacked. */
  size: number;
  /** Bytes inside the archive. */
  packed: number;
  /** When it was last changed, in milliseconds. */
  modified?: number;
  locked: boolean;
};

/** A file that couldn't be finished, and why. */
export type Failure = { name: string; reason: string };
