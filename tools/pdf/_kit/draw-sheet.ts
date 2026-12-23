import { WHOLE } from "./placement";
import type { Placed, Sheet } from "./sheet-plan";
import type { ViewerDocument } from "./viewer";

/** Longest side of the picture of a sheet, in pixels. */
const SIDE = 1100;

/** Most page pictures kept for one file. */
const KEPT = 24;

/** Page pictures by file, so that a change of settings doesn't draw them again. */
const drawn = new WeakMap<ViewerDocument, Map<number, HTMLCanvasElement>>();

/** Gives a picture of a page that is at least about this wide. */
const pictureOf = async (
  document: ViewerDocument,
  page: number,
  width: number,
  signal: AbortSignal,
): Promise<HTMLCanvasElement> => {
  const known = drawn.get(document) ?? new Map<number, HTMLCanvasElement>();
  drawn.set(document, known);
  const ready = known.get(page);
  if (ready && ready.width >= width * 0.8) return ready;
  const { drawPage } = await import("./viewer");
  const proxy = await document.getPage(page + 1);
  const scale = width / proxy.getViewport({ scale: 1 }).width;
  const made = await drawPage(proxy, scale, signal);
  known.delete(page);
  known.set(page, made);
  for (const old of known.keys()) {
    if (known.size <= KEPT) break;
    known.delete(old);
  }
  return made;
};

/** Paints a page picture where the plan wants it. */
const paint = (
  pen: CanvasRenderingContext2D,
  picture: HTMLCanvasElement,
  { view = WHOLE, turn = 0, box }: Placed,
  scale: number,
) => {
  const [boxWidth, boxHeight] = [box.width * scale, box.height * scale];
  const [width, height] =
    turn % 180 ? [boxHeight, boxWidth] : [boxWidth, boxHeight];
  pen.save();
  pen.translate(
    box.x * scale + boxWidth / 2,
    pen.canvas.height - box.y * scale - boxHeight / 2,
  );
  pen.rotate((turn * Math.PI) / 180);
  pen.drawImage(
    picture,
    view.left * picture.width,
    view.top * picture.height,
    (view.right - view.left) * picture.width,
    (view.bottom - view.top) * picture.height,
    -width / 2,
    -height / 2,
    width,
    height,
  );
  pen.restore();
};

/** Draws a sheet of paper with all that is planned to be on it. */
export const drawSheet = async (
  document: ViewerDocument,
  sheet: Sheet,
  signal: AbortSignal,
): Promise<HTMLCanvasElement> => {
  const scale = SIDE / Math.max(sheet.width, sheet.height);
  const canvas = window.document.createElement("canvas");
  canvas.width = Math.round(sheet.width * scale);
  canvas.height = Math.round(sheet.height * scale);
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#fff";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.imageSmoothingQuality = "high";
  for (const item of sheet.items) {
    signal.throwIfAborted();
    const { view = WHOLE, turn = 0, box } = item;
    const seen = (turn % 180 ? box.height : box.width) * scale;
    const width = Math.min(2400, seen / (view.right - view.left));
    paint(
      pen,
      await pictureOf(document, item.page, width, signal),
      item,
      scale,
    );
  }
  pen.strokeStyle = "#999";
  for (const { x, y, width, height } of sheet.frames ?? [])
    pen.strokeRect(
      x * scale,
      canvas.height - (y + height) * scale,
      width * scale,
      height * scale,
    );
  return canvas;
};
