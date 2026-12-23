import { readExif } from "@/tools/security/_kit/exif";
import { readFormat, splitImage } from "@/tools/security/_kit/image-parts";

import type { Report } from "./types";

/** Endings of pictures that can say when they were taken. */
const PHOTO = /\.(jpe?g|heic|heif|avif|png|webp)$/i;
/** Camera details of a JPEG stand at its start, so the rest needn't be read. */
const JPEG_HEAD = 256 * 1024;
/** Other pictures are read whole, up to this size. */
const MOST_BYTES = 100 * 1024 * 1024;
/** Photos that are read side by side. */
const READERS = 6;

/** Finds the camera details in the first part of a JPEG. */
const jpegExif = (bytes: Uint8Array): Uint8Array | undefined => {
  let at = 2;
  while (at + 4 <= bytes.length && bytes[at] === 0xff) {
    const marker = bytes[at + 1];
    // The picture itself begins, so nothing more follows.
    if (marker === 0xda) return undefined;
    const end = at + 2 + ((bytes[at + 2] << 8) | bytes[at + 3]);
    // The segment starts with the word "Exif" and two zeros.
    if (marker === 0xe1 && bytes[at + 4] === 0x45 && bytes[at + 5] === 0x78)
      return bytes.subarray(at + 10, end);
    at = end;
  }
  return undefined;
};

/** Turns the date of a camera into milliseconds, in the time zone of this device. */
export const cameraTime = (text = ""): number | undefined => {
  const parts = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d)(?::(\d\d))?/.exec(text);
  if (!parts) return undefined;
  const [year, month, day, hour, minute, second = 0] = parts
    .slice(1)
    .map((part) => Number(part ?? 0));
  // Cameras whose clock was never set write zeros.
  if (year < 1900 || month < 1 || month > 12 || day < 1 || day > 31)
    return undefined;
  return new Date(year, month - 1, day, hour, minute, second).getTime();
};

/** Reads when a photo was taken; undefined when it doesn't say so. */
export const readPhotoDate = async (
  file: File,
): Promise<number | undefined> => {
  if (!PHOTO.test(file.name)) return undefined;
  try {
    const head = new Uint8Array(await file.slice(0, JPEG_HEAD).arrayBuffer());
    const format = readFormat(head);
    if (!format || (format !== "JPEG" && file.size > MOST_BYTES))
      return undefined;
    const exif =
      format === "JPEG"
        ? jpegExif(head)
        : splitImage(new Uint8Array(await file.arrayBuffer())).parts.find(
            ({ kind }) => kind === "exif",
          )?.body;
    return exif && cameraTime(readExif(exif).values.Taken);
  } catch {
    // A damaged photo has no date that could be trusted.
    return undefined;
  }
};

/** Reads the dates of many photos, in the order of the files. */
export const readPhotoDates = async (
  { files }: { files: readonly File[] },
  report?: Report,
): Promise<(number | undefined)[]> => {
  const dates: (number | undefined)[] = Array(files.length).fill(undefined);
  let next = 0;
  let done = 0;
  /** Reads photos until none are left. */
  const work = async () => {
    while (next < files.length) {
      const index = next;
      next += 1;
      dates[index] = await readPhotoDate(files[index]);
      done += 1;
      if (done % 20 === 0) report?.(done, files.length);
    }
  };
  await Promise.all(Array.from({ length: READERS }, work));
  return dates;
};
