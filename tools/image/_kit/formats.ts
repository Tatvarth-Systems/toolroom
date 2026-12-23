import type { ImageFormat } from "@/tools/security/_kit/image-parts";

/** Formats that the image tools can write. */
export type SaveFormat = "jpg" | "png" | "webp" | "avif";

/** A format to save in, or the one the picture came in. */
export type FormatChoice = SaveFormat | "same";

export const FORMAT_LABELS: Record<SaveFormat, string> = {
  jpg: "JPG",
  png: "PNG",
  webp: "WebP",
  avif: "AVIF",
};

/** What a file was before, including formats that can only be read. */
export type SourceFormat = ImageFormat | "GIF" | "BMP" | "TIFF" | "Other";

/** Gives the format a file is in, when that is one we can write. */
export const storedAs = (source: SourceFormat): SaveFormat | undefined =>
  (
    ({ JPEG: "jpg", PNG: "png", WebP: "webp", AVIF: "avif" }) as Partial<
      Record<SourceFormat, SaveFormat>
    >
  )[source];

/** Picks the closest format that can be written. */
export const sameFormat = (
  source: SourceFormat,
  hasAlpha: boolean,
): SaveFormat => {
  if (source === "JPEG") return "jpg";
  if (source === "WebP") return "webp";
  if (source === "HEIC" || source === "AVIF" || source === "TIFF")
    return hasAlpha ? "png" : "jpg";
  return "png";
};

/** Returns a file's name without its extension. */
export const stemOf = (name: string): string =>
  name.replace(/\.[^.]+$/, "").trim() || "picture";

/** Gives the quality for tools without a slider: exact for PNG, and high for the others. */
export const fineQuality = (
  format: FormatChoice,
  source: SourceFormat,
): number =>
  format === "png" || (format === "same" && source === "PNG") ? 100 : 92;
