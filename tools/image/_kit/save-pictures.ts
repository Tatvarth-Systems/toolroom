import { downloadBlob } from "@/lib/download";
import { createZip } from "@/tools/data/_table/zip";
import type { Bytes } from "@/tools/developer/_kit/bytes";

import type { SaveFormat } from "./formats";

export type PictureFile = { name: string; data: Bytes; format: SaveFormat };

const TYPES: Record<SaveFormat, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};

/** Wraps the bytes of a picture for saving or showing. */
export const toBlob = ({
  data,
  format,
}: Pick<PictureFile, "data" | "format">): Blob =>
  new Blob([data], { type: TYPES[format] });

/** Saves one picture as it is, or several as a ZIP. */
export const savePictures = (
  files: readonly PictureFile[],
  zipName: string,
): void => {
  if (files.length === 1) downloadBlob(toBlob(files[0]), files[0].name);
  else if (files.length)
    downloadBlob(
      new Blob([new Uint8Array(createZip(files))], { type: "application/zip" }),
      zipName,
    );
};
