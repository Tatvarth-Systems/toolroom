import { canHold, writeCanvas, type PictureType } from "../_kit/canvas-file";
import type { OutputFile } from "../_kit/document";
import { runJob } from "../_kit/run-job";
import type { OpenPdf } from "../_kit/types";
import type { Task } from "../_kit/use-task";
import { drawPage, openForViewing, type ViewerDocument } from "../_kit/viewer";
import type { FoundPicture } from "./logic";
import { nameFiles, type SaveAs } from "./names";

export type Found = {
  pictures: FoundPicture[];
  /** Draws the pictures that aren't files of their own. */
  sheets?: ViewerDocument;
};

/** Finds the pictures of a file and opens the helper file that draws the unusual ones. */
export const findPictures: Task<{ pdf: OpenPdf }, Found> = async (
  { pdf },
  options,
) => {
  const { pictures, sheets } = await runJob(
    "extract",
    { source: { file: pdf.file, password: pdf.password } },
    options,
  );
  if (!sheets) return { pictures };
  const opened = await openForViewing(new Blob([sheets]));
  if (opened.state !== "open")
    return { pictures: pictures.filter(({ kind }) => kind === "jpeg") };
  return { pictures, sheets: opened.document };
};

/** Puts a picture on a canvas, at full size or with its longest side at a limit. */
export const paintPicture = async (
  { sheets }: Found,
  picture: FoundPicture,
  {
    side = Infinity,
    background,
    signal,
  }: { side?: number; background?: string; signal?: AbortSignal } = {},
): Promise<HTMLCanvasElement> => {
  const scale = Math.min(1, side / Math.max(picture.width, picture.height));
  if (picture.kind === "drawn") {
    const page = await sheets!.getPage(picture.sheet + 1);
    const canvas = await drawPage(page, scale, signal, {
      most: Infinity,
      background: background ?? "rgba(0,0,0,0)",
    });
    page.cleanup();
    return canvas;
  }
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(picture.width * scale));
  canvas.height = Math.max(1, Math.round(picture.height * scale));
  const bitmap = await createImageBitmap(new Blob([picture.bytes]), {
    resizeWidth: canvas.width,
    resizeHeight: canvas.height,
    resizeQuality: "high",
  });
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0);
  bitmap.close();
  return canvas;
};

/** Makes a small picture as a data address. */
export const makeThumb = async (
  found: Found,
  picture: FoundPicture,
  signal: AbortSignal,
): Promise<string> => {
  const canvas = await paintPicture(found, picture, { side: 240, signal });
  const url = canvas.toDataURL(
    picture.kind === "jpeg" ? "image/jpeg" : "image/png",
    0.8,
  );
  canvas.width = 0;
  return url;
};

export type SaveInput = {
  found: Found;
  /** Positions of the pictures to save. */
  chosen: readonly number[];
  as: SaveAs;
  base: string;
  /** Number of pages in the file, for names that sort well. */
  count: number;
};

/** Writes the chosen pictures as files. JPEGs are copied unless another format is wanted. */
export const savePictures: Task<SaveInput, OutputFile[]> = async (
  { found, chosen, as, base, count },
  { report, signal },
) => {
  const pictures = chosen.map((index) => found.pictures[index]);
  const names = nameFiles(pictures, as, base, count);
  const files: OutputFile[] = [];
  for (const [index, picture] of pictures.entries()) {
    signal.throwIfAborted();
    report(index, pictures.length);
    const name = names[index];
    const type = name.split(".").pop() as PictureType;
    if (picture.kind === "jpeg" && type === "jpg") {
      files.push({ name, data: picture.bytes });
      continue;
    }
    if (!canHold(picture.width, picture.height))
      throw new Error(
        `The picture ${name} has ${picture.width} × ${picture.height} pixels, more than this device can draw. Leave it out and try again.`,
      );
    const canvas = await paintPicture(found, picture, {
      signal,
      background: type === "jpg" ? "#ffffff" : undefined,
    });
    files.push({
      name,
      data: await writeCanvas(canvas, type, { quality: 0.92 }),
    });
    canvas.width = 0;
  }
  return files;
};
