import { latin1, readFormat } from "@/tools/security/_kit/image-parts";

import type { SourceFormat } from "./formats";
import { Problem } from "./problems";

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

/** Opens a picture the right way up. */
export const decodePicture = async (
  file: Blob,
): Promise<{
  bitmap: ImageBitmap;
  format: SourceFormat;
  animated: boolean;
}> => {
  if (!file.size) throw new Problem("This file is empty.");
  const start = new Uint8Array(await file.slice(0, 4096).arrayBuffer());
  const format = formatOf(start);
  const bitmap = await createImageBitmap(file).catch(() => undefined);
  if (!bitmap)
    throw new Problem(
      format === "HEIC"
        ? "This browser can't open HEIC photos. Safari can, or save the photo as JPG first."
        : format === "Other"
          ? "This isn't a picture that the browser can open."
          : `This ${format} file couldn't be opened. It may be damaged${format === "TIFF" ? ", or this browser can't read the format" : ""}.`,
    );
  return { bitmap, format, animated: isAnimated(start, format) };
};
