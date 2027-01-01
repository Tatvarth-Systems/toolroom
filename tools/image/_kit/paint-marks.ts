import { cssFont } from "@/tools/pdf/_marks/fonts";
import { averageCells, gridFor } from "@/tools/security/_kit/cover";

import {
  arrowOutline,
  isArea,
  isLine,
  stepNumbers,
  type AreaMark,
  type Mark,
  type TextMark,
} from "./marks";
import type { Size } from "./size-plan";
import { isLight } from "./watermark";

type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** Space between lines as a share of the letter height. */
const LINE = 1.22;

/** Measures a block of text, with the room its plate needs. */
export const measureMark = (
  context: Context,
  { text, size, font, bold, ground }: TextMark,
): Size => {
  context.save();
  context.font = cssFont({ font, bold }, size);
  const lines = text.split("\n");
  const width = Math.max(
    size * 0.5,
    ...lines.map((line) => context.measureText(line).width),
  );
  context.restore();
  const room = ground === "plate" ? size * 0.7 : size * 0.2;
  return {
    width: width + room,
    height: lines.length * size * LINE + room * 0.6,
  };
};

/** Writes a block of text. */
const paintText = (context: Context, mark: TextMark): void => {
  const { text, size, font, bold, align, ground, groundColor } = mark;
  const box = measureMark(context, mark);
  const lines = text.split("\n");
  context.save();
  context.translate(mark.x, mark.y);
  context.rotate((mark.angle * Math.PI) / 180);
  if (ground === "plate") {
    context.fillStyle = groundColor;
    context.beginPath();
    context.roundRect(
      -box.width / 2,
      -box.height / 2,
      box.width,
      box.height,
      size * 0.22,
    );
    context.fill();
  }
  context.font = cssFont({ font, bold }, size);
  context.textAlign = align;
  context.textBaseline = "alphabetic";
  context.lineJoin = "round";
  const inner = box.width / 2 - (ground === "plate" ? 0.35 : 0.1) * size;
  const x = align === "center" ? 0 : align === "left" ? -inner : inner;
  lines.forEach((line, index) => {
    const y = (index - (lines.length - 1) / 2) * size * LINE + size * 0.35;
    if (ground === "edge") {
      context.strokeStyle = groundColor;
      context.lineWidth = size * 0.16;
      context.strokeText(line, x, y);
    }
    if (ground === "shadow") {
      context.shadowColor = groundColor;
      // Shadows ignore the scale of the canvas, so it is worked in here.
      const { a, b } = context.getTransform();
      const real = Math.hypot(a, b);
      context.shadowBlur = size * 0.18 * real;
      context.shadowOffsetX = size * 0.05 * real;
      context.shadowOffsetY = size * 0.05 * real;
    }
    context.fillStyle = mark.color;
    context.fillText(line, x, y);
  });
  context.restore();
};

/** Swaps an area for a few large squares, worked out from the pixels that are there now. */
const paintPixels = (context: Context, area: AreaMark): void => {
  const { a: scale } = context.getTransform();
  const { width: wide, height: tall } = context.canvas;
  const x = Math.max(0, Math.floor(area.x * scale));
  const y = Math.max(0, Math.floor(area.y * scale));
  const width = Math.min(wide, Math.ceil((area.x + area.width) * scale)) - x;
  const height = Math.min(tall, Math.ceil((area.y + area.height) * scale)) - y;
  if (width < 1 || height < 1) return;
  const { columns, rows } = gridFor({ width, height }, "pixels");
  const cells = averageCells(
    context.getImageData(x, y, width, height).data,
    width,
    height,
    columns,
    rows,
  );
  context.save();
  context.resetTransform();
  context.clearRect(x, y, width, height);
  for (let row = 0; row < rows; row += 1)
    for (let column = 0; column < columns; column += 1) {
      const at = (row * columns + column) * 4;
      context.fillStyle = `rgb(${cells[at]} ${cells[at + 1]} ${cells[at + 2]} / ${cells[at + 3] / 255})`;
      const [left, top] = [
        Math.round((column * width) / columns),
        Math.round((row * height) / rows),
      ];
      context.fillRect(
        x + left,
        y + top,
        Math.round(((column + 1) * width) / columns) - left,
        Math.round(((row + 1) * height) / rows) - top,
      );
    }
  context.restore();
};

/** Tells whether an area of the picture is mostly dark. */
const isDark = (context: Context, area: AreaMark): boolean => {
  const { a: scale } = context.getTransform();
  const { width: wide, height: tall } = context.canvas;
  let light = 0;
  let count = 0;
  // A few dots spread over the area are enough.
  for (let row = 1; row < 8; row += 1)
    for (let column = 1; column < 8; column += 1) {
      const x = Math.floor((area.x + (area.width * column) / 8) * scale);
      const y = Math.floor((area.y + (area.height * row) / 8) * scale);
      if (x < 0 || y < 0 || x >= wide || y >= tall) continue;
      const [r, g, b, alpha] = context.getImageData(x, y, 1, 1).data;
      light += ((r * 0.299 + g * 0.587 + b * 0.114) * alpha) / 255;
      light += 255 - alpha;
      count += 1;
    }
  return count > 0 && light / count < 90;
};

/** Draws an area: an outline, a marker or a cover. */
const paintArea = (context: Context, mark: AreaMark): void => {
  const { kind, x, y, width, height, thick, color } = mark;
  if (kind === "pixels") return paintPixels(context, mark);
  context.save();
  context.fillStyle = color;
  context.strokeStyle = color;
  context.lineWidth = thick;
  // A marker darkens light paper, but on a dark screen it has to add light.
  if (kind === "highlight")
    context.globalCompositeOperation = isDark(context, mark)
      ? "screen"
      : "multiply";
  if (kind === "highlight") context.fillRect(x, y, width, height);
  else if (kind === "cover") {
    // Whole pixels of the saved picture, or what lies under the edge would shine through.
    const { a: scale } = context.getTransform();
    const left = Math.floor(x * scale) / scale;
    const top = Math.floor(y * scale) / scale;
    context.fillRect(
      left,
      top,
      Math.ceil((x + width) * scale) / scale - left,
      Math.ceil((y + height) * scale) / scale - top,
    );
  } else {
    context.beginPath();
    if (kind === "oval")
      context.ellipse(
        x + width / 2,
        y + height / 2,
        width / 2,
        height / 2,
        0,
        0,
        Math.PI * 2,
      );
    else
      context.roundRect(
        x,
        y,
        width,
        height,
        Math.min(thick, width / 2, height / 2),
      );
    context.stroke();
  }
  context.restore();
};

/** Draws everything that is not text or an area. */
const paintStroke = (
  context: Context,
  mark: Exclude<Mark, TextMark | AreaMark>,
  number: number,
): void => {
  context.save();
  context.fillStyle = mark.color;
  context.strokeStyle = mark.color;
  context.lineCap = "round";
  context.lineJoin = "round";
  if (mark.kind === "step") {
    const { x, y, size, color } = mark;
    const ink = isLight(color) ? "#000000" : "#ffffff";
    context.beginPath();
    context.arc(x, y, size * 0.46, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = ink;
    context.lineWidth = size * 0.07;
    context.stroke();
    context.fillStyle = ink;
    context.font = cssFont(
      { font: "sans", bold: true },
      size * (number > 9 ? 0.44 : 0.56),
    );
    context.textAlign = "center";
    context.textBaseline = "alphabetic";
    context.fillText(String(number), x, y + size * (number > 9 ? 0.16 : 0.2));
  } else if (mark.kind === "arrow") {
    context.beginPath();
    for (const { x, y } of arrowOutline(mark)) context.lineTo(x, y);
    context.closePath();
    context.fill();
  } else {
    context.lineWidth = mark.thick;
    context.beginPath();
    if (isLine(mark)) {
      context.moveTo(mark.from.x, mark.from.y);
      context.lineTo(mark.to.x, mark.to.y);
    } else {
      const { points } = mark;
      context.moveTo(points[0].x, points[0].y);
      // Curves through the middle of each step take out the corners of a shaky hand.
      points.slice(1).forEach((point, index) => {
        const last = points[index];
        context.quadraticCurveTo(
          last.x,
          last.y,
          (last.x + point.x) / 2,
          (last.y + point.y) / 2,
        );
      });
      const end = points[points.length - 1];
      context.lineTo(end.x, end.y);
    }
    context.stroke();
  }
  context.restore();
};

/** Tells whether a mark hides what is below it. */
const isCover = ({ kind }: Mark): boolean =>
  kind === "pixels" || kind === "cover";

/** Draws marks on a picture. Covers come first, so that they hide the picture and never another mark. */
export const paintMarks = (context: Context, marks: readonly Mark[]): void => {
  const numbers = stepNumbers(marks);
  for (const mark of [
    ...marks.filter(isCover),
    ...marks.filter((mark) => !isCover(mark)),
  ])
    if (mark.kind === "text") paintText(context, mark);
    else if (isArea(mark)) paintArea(context, mark);
    else paintStroke(context, mark, numbers.get(mark.id) ?? 0);
};
