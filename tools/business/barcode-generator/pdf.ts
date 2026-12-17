import { jsPDF } from "jspdf";

import { tidyText } from "../_documents/characters";
import type { PdfFonts } from "../_documents/pdf";
import type { LabelEntry } from "./label";
import { layoutFor, placeLabel, type Paper } from "./logic";

/** Font sizes are in points, whatever unit the page uses. */
const POINTS_PER_MM = 72 / 25.4;
/** Taken off each side of a bar, in mm. Printers ink every dot a shape touches, so a bar ending exactly on a dot would gain one. */
const TRIM = 0.01;

/** Builds a PDF of labels at their real size: A4 sheets, or a page for each label of a roll. */
export const renderLabels = (
  entries: readonly LabelEntry[],
  paper: Paper,
  fonts: PdfFonts,
): jsPDF => {
  const { width, height } = paper.page;
  const orientation = width > height ? "landscape" : "portrait";
  const doc = new jsPDF({
    unit: "mm",
    format: [width, height],
    orientation,
    compress: true,
    putOnlyUsedFonts: true,
  });
  doc.addFileToVFS("regular.ttf", fonts.regular);
  doc.addFont("regular.ttf", "Inter", "normal");
  doc.addFileToVFS("bold.ttf", fonts.bold);
  doc.addFont("bold.ttf", "Inter", "bold");
  doc.setProperties({ title: "Barcode labels" });
  // Opens the print window at real size in viewers that honour it; shrunken bars may not scan.
  doc.viewerPreferences({ PrintScaling: "None" });
  doc.setFillColor("#000000");
  doc.setTextColor("#000000");
  doc.setDrawColor("#a8a29e");
  doc.setLineWidth(0.1);

  let index = 0;
  for (const entry of entries) {
    const layout = layoutFor(entry, paper);
    for (let copy = 0; copy < paper.copies; copy++) {
      const { page, x, y } = placeLabel(index, paper);
      if (page >= doc.getNumberOfPages())
        doc.addPage([width, height], orientation);
      if (paper.outline) doc.rect(x, y, layout.width, layout.height);
      for (const bar of layout.bars)
        doc.rect(
          x + bar.x + TRIM,
          y + bar.y,
          bar.width - TRIM * 2,
          bar.height,
          "F",
        );
      for (const text of layout.texts) {
        doc.setFont("Inter", text.bold ? "bold" : "normal");
        doc.setFontSize(text.size * POINTS_PER_MM);
        doc.text(tidyText(text.text), x + text.x, y + text.y, {
          align: "center",
        });
      }
      index++;
    }
  }
  return doc;
};
