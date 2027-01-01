import { readExif, type Exif } from "@/tools/security/_kit/exif";
import { readFormat, splitImage } from "@/tools/security/_kit/image-parts";

import type { Report } from "./types";

/** Endings of pictures that can say when they were taken. */
const PHOTO = /\.(jpe?g|heic|heif|avif|png|webp)$/i;
/** Unprocessed camera pictures that are built like a TIFF, with the details near the start. */
const RAW = /\.(dng|cr2|nef|arw|orf|pef|srw|tiff?)$/i;
const VIDEO = /\.(mp4|m4v|mov|3gp)$/i;
/** Whether a file is a photo or a video. */
export const isPicture = (name: string): boolean =>
  PHOTO.test(name) ||
  RAW.test(name) ||
  VIDEO.test(name) ||
  /\.(gif|bmp|cr3|raf|rw2|avi|mkv|webm|mts|m2ts|mpe?g|wmv)$/i.test(name);

/** Camera details of a JPEG stand at its start, so the rest needn't be read. */
const JPEG_HEAD = 256 * 1024;
const RAW_HEAD = 1024 * 1024;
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

/** Videos count seconds from 1904, in world time. */
const VIDEO_EPOCH = 2_082_844_800;
/** Boxes looked at before giving up on a video. */
const MOST_BOXES = 200;

/** Finds a box of an MP4 or MOV file by its name, and returns where its content is. */
const findBox = async (
  file: File,
  wanted: string,
  from: number,
  to: number,
): Promise<{ start: number; end: number } | undefined> => {
  let at = from;
  for (let count = 0; count < MOST_BOXES && at + 8 <= to; count += 1) {
    const view = new DataView(await file.slice(at, at + 16).arrayBuffer());
    let size = view.getUint32(0);
    let head = 8;
    if (size === 1) {
      size = Number(view.getBigUint64(8));
      head = 16;
    }
    // A size of zero means that the box goes on until the end.
    const end = size ? at + size : to;
    if (end < at + head) return undefined;
    const name = String.fromCharCode(
      ...[4, 5, 6, 7].map((place) => view.getUint8(place)),
    );
    if (name === wanted) return { start: at + head, end: Math.min(end, to) };
    at = end;
  }
  return undefined;
};

/** Reads when a video was recorded. */
const readVideoDate = async (file: File): Promise<number | undefined> => {
  const movie = await findBox(file, "moov", 0, file.size);
  const header = movie && (await findBox(file, "mvhd", movie.start, movie.end));
  if (!header) return undefined;
  const view = new DataView(
    await file.slice(header.start, header.start + 12).arrayBuffer(),
  );
  const seconds =
    view.getUint8(0) === 1 ? Number(view.getBigUint64(4)) : view.getUint32(4);
  // Many programs leave the date empty.
  return seconds > VIDEO_EPOCH ? (seconds - VIDEO_EPOCH) * 1000 : undefined;
};

/** A date in a file name, such as IMG_20260309_174510 or IMG-20260309-WA0001, perhaps with a time. */
const NAME_DATE =
  /(?<!\d)((?:19[89]|20\d)\d)([-_.]?)(0[1-9]|1[0-2])\2(0[1-9]|[12]\d|3[01])(?:(?:[ _T-]| at )([01]\d|2[0-3])[-_.:]?([0-5]\d)[-_.:]?([0-5]\d)\d{0,3})?(?!\d)/;

/** A name with a clock of twelve hours, such as Screenshot 2026-11-02 at 8.15.00 PM. */
const TWELVE_HOURS =
  /(?<!\d)((?:19[89]|20\d)\d)-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01]) at (1[0-2]|0?[1-9])[.:-]([0-5]\d)[.:-]([0-5]\d)[ \u202f]?([AP])M/i;

/** Reads the date that phones and messengers write into file names. */
export const dateFromName = (name: string): number | undefined => {
  const twelve = TWELVE_HOURS.exec(name);
  if (twelve) {
    const [year, month, day, hour, minute, second] = twelve
      .slice(1, 7)
      .map(Number);
    const isLate = twelve[7].toUpperCase() === "P";
    return new Date(
      year,
      month - 1,
      day,
      (hour % 12) + (isLate ? 12 : 0),
      minute,
      second,
    ).getTime();
  }
  const parts = NAME_DATE.exec(name);
  if (!parts) return undefined;
  const [, year, , month, day, hour = 0, minute = 0, second = 0] = parts;
  const time = new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second),
  ).getTime();
  // A number that looks like a day far ahead is something else.
  return time < Date.now() + 86_400_000 ? time : undefined;
};

/** Reads the camera details of a photo; undefined when it has none. */
export const readPhotoExif = async (file: File): Promise<Exif | undefined> => {
  try {
    if (RAW.test(file.name)) {
      const head = await file.slice(0, RAW_HEAD).arrayBuffer();
      return readExif(new Uint8Array(head));
    }
    if (!PHOTO.test(file.name)) return undefined;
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
    return exif && readExif(exif);
  } catch {
    // Details of a damaged photo can't be trusted.
    return undefined;
  }
};

/** Reads when a photo or video was taken; undefined when it doesn't say so. */
export const readPhotoDate = async (
  file: File,
): Promise<number | undefined> => {
  try {
    if (VIDEO.test(file.name)) return await readVideoDate(file);
    return cameraTime((await readPhotoExif(file))?.values.Taken);
  } catch {
    // A damaged video has no date that could be trusted.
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
