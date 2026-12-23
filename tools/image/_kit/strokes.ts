import type { Point } from "./marks";

/** One line of the brush, in pixels of the picture. */
export type Stroke = {
  /** Brings the picture back instead of taking it away. */
  isKeep: boolean;
  width: number;
  points: readonly Point[];
};

/** Follows the brush on a picture whose background was cut away. `original` has to be in the same size. */
export const paintStrokes = (
  context: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  original: CanvasImageSource,
  strokes: readonly Stroke[],
  scale: number,
): void => {
  if (!strokes.length) return;
  const back = context.createPattern(original, "no-repeat");
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  for (const { isKeep, width, points } of strokes) {
    context.globalCompositeOperation = isKeep
      ? "source-over"
      : "destination-out";
    context.strokeStyle = isKeep && back ? back : "#000000";
    context.lineWidth = width * scale;
    context.beginPath();
    points.forEach(({ x, y }, index) =>
      index
        ? context.lineTo(x * scale, y * scale)
        : context.moveTo(x * scale, y * scale),
    );
    // A click is a line without a length, which some browsers leave out.
    if (points.length === 1)
      context.lineTo(points[0].x * scale + 0.01, points[0].y * scale);
    context.stroke();
  }
  context.restore();
};
