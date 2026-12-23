import { concatBytes, type Bytes } from "@/tools/developer/_kit/bytes";
import {
  readFormat,
  readOrientation,
  splitImage,
} from "@/tools/security/_kit/image-parts";

import { readJpegHeader } from "../_kit/jpeg";

/** A JPEG ready to be put into a PDF as it is. */
export type PlainJpeg = {
  /** The picture without anything written beside it, such as the place it was taken. */
  bytes: Bytes;
  width: number;
  height: number;
  components: number;
  /** How a viewer has to turn or mirror it, from 1 (not at all) to 8. */
  orientation: number;
  profile?: Bytes;
  /** Whether Adobe's mark is there, which means that printing inks are stored inverted. */
  isAdobe: boolean;
};

/** Takes a JPEG apart, or gives undefined for other formats and unusual files. */
export const readPlainJpeg = (bytes: Uint8Array): PlainJpeg | undefined => {
  if (readFormat(bytes) !== "JPEG") return undefined;
  const header = readJpegHeader(bytes);
  if (!header || ![1, 3, 4].includes(header.components)) return undefined;
  try {
    const { parts } = splitImage(bytes);
    const exif = parts.find(({ kind }) => kind === "exif");
    const profile = concatBytes(
      ...parts.filter(({ kind }) => kind === "color").map(({ body }) => body),
    );
    // The signature "acsp" marks a real profile; its color space has to match the picture.
    const text = new TextDecoder("latin1");
    const space = { 1: "GRAY", 3: "RGB ", 4: "CMYK" }[header.components];
    const isUsable =
      text.decode(profile.subarray(36, 40)) === "acsp" &&
      text.decode(profile.subarray(16, 20)) === space;
    return {
      ...header,
      bytes: concatBytes(
        ...parts
          .filter(({ kind }) => kind === "image")
          .map(({ start, end }) => bytes.subarray(start, end)),
      ),
      orientation: exif ? readOrientation(exif.body) : 1,
      isAdobe: parts.some(({ name }) => name === "APP14"),
      ...(isUsable && { profile }),
    };
  } catch {
    return undefined;
  }
};

/** Whether a file keeps every pixel exactly, as screenshots do. Such a picture isn't turned into a JPEG. */
export const isLossless = (bytes: Uint8Array): boolean => {
  const format = readFormat(bytes);
  // GIF and BMP aren't among the formats known here, and both are lossless.
  if (!format || format === "PNG") return true;
  if (format !== "WebP") return false;
  try {
    return splitImage(bytes).parts.some(({ name }) => name === "VP8L");
  } catch {
    return false;
  }
};
