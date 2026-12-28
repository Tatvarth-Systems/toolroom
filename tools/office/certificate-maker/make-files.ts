import { jsPDF } from "jspdf";

import { exactSvgUrl, loadSvg } from "@/tools/design/_kit/draw-svg";

import type { Drawing } from "../_kit/draw";

/** Dots per inch of the pictures: sharp in print, and a certificate stays well under 1 MB. */
const DPI = 200;

/** Draws a certificate as a picture. */
export const toPicture = async (
  { svg, width, height }: Drawing,
  type: "image/png" | "image/jpeg",
): Promise<Blob> => {
  const image = await loadSvg(svg, exactSvgUrl);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round((width / 96) * DPI);
  canvas.height = Math.round((height / 96) * DPI);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, type, 0.92),
  );
  // Phones keep the memory of a canvas until it is emptied.
  canvas.width = 0;
  if (!blob) throw new Error("No picture");
  return blob;
};

/** Puts pictures on pages of a PDF, one each. */
export const toPdf = async (
  pictures: readonly Blob[],
  [width, height]: readonly [number, number],
  title: string,
): Promise<Blob> => {
  const isWide = width > height;
  const pdf = new jsPDF({
    unit: "mm",
    format: [width, height],
    orientation: isWide ? "landscape" : "portrait",
  });
  pdf.setProperties({ title });
  for (const [index, picture] of pictures.entries()) {
    if (index) pdf.addPage([width, height], isWide ? "landscape" : "portrait");
    pdf.addImage(
      new Uint8Array(await picture.arrayBuffer()),
      "JPEG",
      0,
      0,
      width,
      height,
      `page-${index}`,
    );
  }
  return pdf.output("blob");
};
