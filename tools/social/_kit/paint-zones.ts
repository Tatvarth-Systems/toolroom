import { SCREEN, type CoveredPart } from "./safe-zones";

type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** Height of the labels, in pixels of the screen. */
const LETTER = 34;

/** Shades what an app covers, on a canvas of any size with the shape of a phone screen. */
export const paintZones = (
  context: Context,
  parts: readonly CoveredPart[],
): void => {
  const { width, height } = context.canvas;
  context.save();
  context.scale(width / SCREEN.width, height / SCREEN.height);
  // One path for all of them, so that parts that overlap don't get darker.
  context.beginPath();
  for (const part of parts)
    context.rect(part.x, part.y, part.width, part.height);
  context.fillStyle = "rgb(190 24 60 / 0.5)";
  context.fill("nonzero");
  context.fillStyle = "#ffffff";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `600 ${LETTER}px sans-serif`;
  for (const { x, y, width: wide, height: high, label } of parts) {
    if (!label) continue;
    context.save();
    context.translate(x + wide / 2, y + high / 2);
    // Narrow strips are labelled from bottom to top.
    if (context.measureText(label).width > wide) context.rotate(-Math.PI / 2);
    context.fillText(label, 0, 0);
    context.restore();
  }
  context.restore();
};
