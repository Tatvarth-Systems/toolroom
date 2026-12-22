import {
  cleanImage,
  isRemovable,
  readOrientation,
  splitImage,
} from "../_kit/image-parts";
import { PART_NAMES } from "../_kit/image-report";

export type Cleaned = {
  data: Uint8Array<ArrayBuffer>;
  /** What was taken out, in plain words. Empty when there was nothing. */
  removed: string[];
};

/** Removes everything but the picture from an image file. Throws a sentence for the visitor. */
export const removeMetadata = (bytes: Uint8Array): Cleaned => {
  const image = splitImage(bytes);
  const removed = image.parts.filter(
    // EXIF of this size holds only the turn of the picture, as this tool leaves it.
    (part) =>
      isRemovable(part) &&
      !(
        part.kind === "exif" &&
        part.body.length <= 26 &&
        readOrientation(part.body) > 1
      ) &&
      // What this tool leaves in HEIC files is empty.
      part.body.some((byte) => byte !== 0 && byte !== 0x20) &&
      !isEmptyExif(part.body),
  );
  return {
    data: cleanImage(image),
    removed: [
      ...new Set(removed.flatMap(({ kind }) => PART_NAMES[kind] ?? [])),
    ],
  };
};

/** Returns whether EXIF data has no entries at all. */
const isEmptyExif = (body: Uint8Array): boolean =>
  body[0] === 0x4d && body.subarray(8).every((byte) => byte === 0);

/** Names a cleaned file after the original, or neutrally, since names such as IMG_20260314 give away the date. */
export const cleanName = (
  name: string,
  neutral: boolean,
  number: number,
): string => {
  const dot = name.lastIndexOf(".");
  const [stem, extension] =
    dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""];
  return neutral
    ? `photo-${number}${extension.toLowerCase()}`
    : `${stem}-clean${extension}`;
};
