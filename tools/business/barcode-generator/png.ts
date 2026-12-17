import { FONT, type LabelLayout } from "./label";

/** Dots for each millimetre, about 600 to the inch, before rounding to whole dots per bar. */
const DENSITY = 24;

/** Draws a label as a PNG in which every bar is a whole number of dots, so its edges stay sharp. */
export const labelPng = (layout: LabelLayout): Promise<Blob> => {
  const scale = Math.ceil(layout.module * DENSITY) / layout.module;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(layout.width * scale);
  canvas.height = Math.round(layout.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available");

  /** Moves a position to a whole dot; the hair added makes every half round the same way. */
  const snap = (value: number): number => Math.round(value * scale + 1e-6);
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#000000";
  for (const { x, y, width, height } of layout.bars) {
    const [left, top] = [snap(x), snap(y)];
    context.fillRect(left, top, snap(x + width) - left, snap(y + height) - top);
  }
  context.textAlign = "center";
  context.textBaseline = "alphabetic";
  for (const { text, x, y, size, bold } of layout.texts) {
    context.font = `${bold ? 600 : 400} ${size * scale}px ${FONT}`;
    context.fillText(text, x * scale, y * scale);
  }
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No image"))),
      "image/png",
    );
  });
};
