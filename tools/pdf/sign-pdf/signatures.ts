import { cssFont } from "../_marks/fonts";
import {
  inkFrom,
  type InkMark,
  type Mark,
  type Point,
  type TextMark,
} from "../_marks/marks";
import { inkPath } from "../_marks/marks-layer";
import { textBox } from "../_marks/measure";

/** A signature that is ready to be put on pages. */
export type Signature = {
  id: number;
  label: string;
  mark: Mark;
};

/** Usual size of a signature on paper, in points: about 5 by 2 cm at most. */
const ROOM = { width: 140, height: 55 };

/** Fits something into the usual size of a signature. */
export const fitSignature = (width: number, height: number): number =>
  Math.min(ROOM.width / width, ROOM.height / height);

/** Turns strokes from the drawing area into a signature of the usual size. */
export const signatureFromStrokes = (
  strokes: readonly (readonly Point[])[],
  stroke: string,
  thickness: number,
): InkMark => {
  const mark = inkFrom(strokes, { stroke, thickness });
  const scale = Math.min(0.6, fitSignature(mark.width, mark.height));
  return {
    ...mark,
    x: 0,
    y: 0,
    width: mark.width * scale,
    height: mark.height * scale,
    thickness: thickness * scale,
  };
};

/** Draws a signature on a clear canvas, so that it can be saved and used again. */
export const drawSignature = (mark: InkMark | TextMark): HTMLCanvasElement => {
  const box = mark.kind === "text" ? textBox(mark) : mark;
  // Handwriting reaches far out of its line.
  const pad = mark.kind === "text" ? mark.size * 0.6 : mark.thickness * 2;
  const scale = 1200 / (box.width + pad * 2);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round((box.width + pad * 2) * scale);
  canvas.height = Math.round((box.height + pad * 2) * scale);
  const context = canvas.getContext("2d")!;
  context.scale(scale, scale);
  context.translate(pad - box.x, pad - box.y);
  if (mark.kind === "text") {
    context.font = cssFont(mark, mark.size);
    context.fillStyle = mark.color;
    context.fillText(mark.lines[0], mark.x, mark.y);
  } else {
    context.strokeStyle = mark.stroke;
    context.lineWidth = mark.thickness;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.stroke(new Path2D(inkPath(mark)));
  }
  return canvas;
};
