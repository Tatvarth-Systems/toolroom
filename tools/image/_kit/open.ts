import { latin1, readFormat } from "@/tools/security/_kit/image-parts";

import type { SourceFormat } from "./formats";
import { Problem } from "./problems";
import { toBitmap } from "./raw-pixels";

/** Recognises a picture file by its first bytes. */
export const formatOf = (bytes: Uint8Array): SourceFormat => {
  const known = readFormat(bytes);
  if (known) return known;
  const start = latin1(bytes.subarray(0, 4));
  if (start === "GIF8") return "GIF";
  if (start.startsWith("BM")) return "BMP";
  if (start === "II*\0" || start === "MM\0*") return "TIFF";
  return "Other";
};

/** Tells whether a file holds a moving picture, of which only the first frame can be used. */
export const isAnimated = (
  bytes: Uint8Array,
  format: SourceFormat,
): boolean => {
  const start = latin1(bytes.subarray(0, 4096));
  if (format === "GIF") return start.includes("NETSCAPE2.0");
  if (format === "WebP") return start.includes("ANIM");
  if (format === "PNG") return start.includes("acTL");
  return false;
};

/** What a picture file turned out to be. */
export type Opened = {
  bitmap: ImageBitmap;
  format: SourceFormat;
  animated: boolean;
  /** More than 1 only for a TIFF, the one format here with several pages. */
  pages: number;
};

/** Says why a picture couldn't be opened. */
const explain = (format: SourceFormat): string =>
  format === "Other"
    ? "This isn't a picture that can be opened here."
    : `This ${format} file couldn't be opened. It may be damaged.`;

/** Unpacks a TIFF page with our own reader, since most browsers have none. */
const openTiff = async (file: Blob, page: number) => {
  const { readTiff } = await import("./tiff");
  const read = await readTiff(await file.arrayBuffer(), page);
  return { bitmap: await toBitmap(read), pages: read.pages };
};

/** Opens a picture the right way up; `page` counts from 0. */
export const decodePicture = async (file: Blob, page = 0): Promise<Opened> => {
  if (!file.size) throw new Problem("This file is empty.");
  const start = new Uint8Array(await file.slice(0, 4096).arrayBuffer());
  const format = formatOf(start);
  const about = { format, animated: isAnimated(start, format) };
  if (format === "TIFF")
    try {
      return { ...about, ...(await openTiff(file, page)) };
    } catch (problem) {
      // Safari has a reader of its own, which knows a few more kinds but only the first page.
      const bitmap = page
        ? undefined
        : await createImageBitmap(file).catch(() => undefined);
      if (bitmap) return { ...about, bitmap, pages: 1 };
      if (problem instanceof Problem || problem instanceof RangeError)
        throw problem;
      throw new Problem(explain(format));
    }
  const bitmap = await createImageBitmap(file).catch(() => undefined);
  if (bitmap) return { ...about, bitmap, pages: 1 };
  if (format !== "HEIC") throw new Problem(explain(format));
  const { readHeic } = await import("./heic");
  return { ...about, bitmap: await toBitmap(await readHeic(file)), pages: 1 };
};

/** Opens a picture for showing it at full size, also when the browser itself can't read the format. */
export const openPicture = async ({
  file,
  page,
}: {
  file: Blob;
  page?: number;
}): Promise<ImageBitmap> => (await decodePicture(file, page)).bitmap;
