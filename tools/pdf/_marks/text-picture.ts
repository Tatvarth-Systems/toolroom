import { makeCanvas } from "../_kit/browser-codec";
import { cssFont, installFace } from "./fonts";
import type { Look } from "./marks";

/** Text as a picture: how much ink each dot gets, and its place around the start of the line. Lengths are in points. */
export type TextPicture = {
  ink: Uint8Array;
  columns: number;
  rows: number;
  /** From the start of the line to the left edge of the picture; negative when letters reach out. */
  left: number;
  /** From the line on which the text stands up to the top edge. */
  top: number;
  width: number;
  height: number;
  /** How far the text itself goes, which counts for its alignment. */
  advance: number;
};

/** Draws one line of text as a picture. */
export type TextDrawer = (text: string, look: Look) => Promise<TextPicture>;

/** Dots per point: 600 per inch, as fine as a good printer. */
const DENSITY = 600 / 72;

/** Most dots along a side. Large letters need fewer dots per point to look sharp. */
const MOST = 4000;

/** Draws text with the browser, which knows how letters join in Hindi, Arabic and other scripts. */
export const drawTextPicture: TextDrawer = async (text, look) => {
  await installFace(look);
  const probe = makeCanvas(1, 1).context;
  probe.font = cssFont(look, 100);
  const size = probe.measureText(text);
  const share = look.size / 100;
  const pad = look.size * 0.08;
  const left = -size.actualBoundingBoxLeft * share - pad;
  const right = size.actualBoundingBoxRight * share + pad;
  const top = size.actualBoundingBoxAscent * share + pad;
  const bottom = size.actualBoundingBoxDescent * share + pad;
  const [width, height] = [right - left, top + bottom];
  const density = Math.min(DENSITY, MOST / Math.max(width, height));
  const columns = Math.max(1, Math.ceil(width * density));
  const rows = Math.max(1, Math.ceil(height * density));
  const { canvas, context } = makeCanvas(columns, rows);
  context.font = cssFont(look, look.size * density);
  context.fillText(text, -left * density, top * density);
  const { data } = context.getImageData(0, 0, columns, rows);
  canvas.width = 0;
  return {
    ink: Uint8Array.from(
      { length: columns * rows },
      (_, at) => data[at * 4 + 3],
    ),
    columns,
    rows,
    left,
    top,
    width: columns / density,
    height: rows / density,
    advance: size.width * share,
  };
};
