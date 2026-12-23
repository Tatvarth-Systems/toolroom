import { canHold, writeCanvas, type PictureType } from "../_kit/canvas-file";
import type { OutputFile } from "../_kit/document";
import type { OpenPdf } from "../_kit/types";
import type { Task } from "../_kit/use-task";
import { drawPage } from "../_kit/viewer";
import { checkSize, pictureName, pixelSize, planLong } from "./logic";

export type DrawInput = {
  pdf: OpenPdf;
  pages: readonly number[];
  type: PictureType;
  dpi: number;
  quality: number;
  isTransparent: boolean;
  /** Joins all pages into one picture. */
  isLong: boolean;
  base: string;
};

const TOO_LARGE =
  "This device can't draw a picture that large. Choose fewer dots per inch or fewer pages.";

/** Turns pages into picture files, one after the other, so that memory holds one drawing at a time. */
export const drawPages: Task<DrawInput, OutputFile[]> = async (
  { pdf, pages, type, dpi, quality, isTransparent, isLong, base },
  { report, signal },
) => {
  const background = isTransparent ? "rgba(0,0,0,0)" : "#ffffff";
  const tested = new Set<string>();
  /** Stops with a sentence when a picture is too large for the format or the device. */
  const check = (width: number, height: number) => {
    const key = `${width}x${height}`;
    if (tested.has(key)) return;
    const problem = checkSize(width, height, type);
    if (problem) throw new Error(problem);
    if (!canHold(width, height)) throw new Error(TOO_LARGE);
    tested.add(key);
  };
  /** Draws one page. */
  const draw = async (page: number) => {
    signal.throwIfAborted();
    const [width, height] = pixelSize(pdf.sizes[page], dpi);
    check(width, height);
    const proxy = await pdf.document.getPage(page + 1);
    const canvas = await drawPage(proxy, dpi / 72, signal, {
      most: Infinity,
      background,
    });
    proxy.cleanup();
    return canvas;
  };

  if (isLong) {
    const { width, height, places } = planLong(pdf.sizes, pages, dpi);
    check(width, height);
    const whole = document.createElement("canvas");
    whole.width = width;
    whole.height = height;
    const pen = whole.getContext("2d")!;
    if (!isTransparent) {
      pen.fillStyle = background;
      pen.fillRect(0, 0, width, height);
    }
    for (const [index, { page, left, top }] of places.entries()) {
      report(index, places.length);
      const canvas = await draw(page);
      pen.drawImage(canvas, left, top);
      canvas.width = 0;
    }
    const data = await writeCanvas(whole, type, { quality, dpi });
    whole.width = 0;
    return [{ name: `${base}.${type}`, data }];
  }

  const files: OutputFile[] = [];
  for (const [index, page] of pages.entries()) {
    report(index, pages.length);
    const canvas = await draw(page);
    files.push({
      name: pictureName(base, page, pdf.sizes.length, type),
      data: await writeCanvas(canvas, type, { quality, dpi }),
    });
    canvas.width = 0;
  }
  return files;
};
