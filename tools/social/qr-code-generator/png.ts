import { qrRuns } from "@/lib/qr";

/** Draws a QR grid as a PNG about `width` pixels wide; whole pixels per square keep the edges sharp. */
export const qrPng = (
  grid: readonly (readonly boolean[])[],
  dark: string,
  light: string,
  width = 1200,
): Promise<Blob> => {
  const unit = Math.max(4, Math.round(width / grid.length));
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = unit * grid.length;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available");
  context.fillStyle = light;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = dark;
  for (const { x, y, length } of qrRuns(grid))
    context.fillRect(x * unit, y * unit, length * unit, unit);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No image"))),
      "image/png",
    );
  });
};
