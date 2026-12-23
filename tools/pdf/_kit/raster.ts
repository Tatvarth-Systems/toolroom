import type { Report } from "./document";
import { encodeGrayJpeg } from "./jpeg";
import type { PicturePage } from "./picture-pages";
import { toGrayPixels } from "./pixels";
import { drawPage, type ViewerDocument } from "./viewer";

export { drawPage, openForViewing } from "./viewer";

/** How pages are turned into pictures: dots per inch, JPEG quality from 0 to 1, and whether color is dropped. */
export type RasterSettings = { dpi: number; quality: number; gray?: boolean };

/** Writes a drawn page as a JPEG. */
export const encodeCanvas = async (
  canvas: HTMLCanvasElement,
  { quality, gray }: Omit<RasterSettings, "dpi">,
): Promise<Uint8Array> => {
  const { width, height } = canvas;
  if (gray) {
    const { data } = canvas.getContext("2d")!.getImageData(0, 0, width, height);
    const pixels = toGrayPixels({ width, height, channels: 4, data });
    return encodeGrayJpeg(pixels.data, width, height, quality);
  }
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", quality),
  );
  if (!blob)
    throw new Error(
      "This device ran out of memory. Choose fewer dots per inch.",
    );
  return new Uint8Array(await blob.arrayBuffer());
};

/** Draws pages as pictures, one after the other, so that memory never holds more than one. */
export const drawPicturePages = async (
  document: ViewerDocument,
  pages: readonly number[],
  settings: RasterSettings,
  {
    report,
    signal,
    paint,
  }: {
    report?: Report;
    signal?: AbortSignal;
    /** Paints over a page before it becomes a picture. The scale is pixels for each point. */
    paint?: (
      context: CanvasRenderingContext2D,
      page: number,
      scale: number,
    ) => void;
  } = {},
): Promise<PicturePage[]> => {
  const made: PicturePage[] = [];
  for (const [index, page] of pages.entries()) {
    signal?.throwIfAborted();
    report?.(index, pages.length);
    const proxy = await document.getPage(page + 1);
    const { width, height } = proxy.getViewport({ scale: 1 });
    const canvas = await drawPage(proxy, settings.dpi / 72, signal);
    paint?.(canvas.getContext("2d")!, page, canvas.width / width);
    made.push({ jpeg: await encodeCanvas(canvas, settings), width, height });
    canvas.width = 0;
    proxy.cleanup();
  }
  return made;
};

/** Draws every page small and passes its pixels on, to find empty or colored ones. */
export const inspectPages = async (
  document: ViewerDocument,
  side: number,
  visit: (page: number, pixels: ImageData) => void,
  signal?: AbortSignal,
): Promise<void> => {
  for (let page = 0; page < document.numPages; page += 1) {
    signal?.throwIfAborted();
    const proxy = await document.getPage(page + 1);
    const { width, height } = proxy.getViewport({ scale: 1 });
    const canvas = await drawPage(
      proxy,
      side / Math.max(width, height),
      signal,
    );
    visit(
      page,
      canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height),
    );
    canvas.width = 0;
    proxy.cleanup();
  }
};
