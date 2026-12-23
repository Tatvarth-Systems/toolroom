import {
  PDFDocument,
  rgb,
  StandardFonts,
  type PDFArray,
} from "@cantoo/pdf-lib";

import { saveDocument, type OutputFile } from "./document";
import { writeBookmarks } from "./structure";

const INK = rgb(0.11, 0.1, 0.09);
const GREY = rgb(0.34, 0.33, 0.31);
const ORANGE = rgb(0.92, 0.35, 0.05);

const PARTS = [
  "Summary",
  "Orders by month",
  "Costs",
  "Customers",
  "Plan for next year",
  "Notes",
];

const TEXT = [
  "This is a sample file, made on your device so you can try the tool.",
  "Every page has its own heading and number, so you can see what moved,",
  "what was left out and what stayed the same.",
];

/** Makes one sample report. */
const makeReport = async (title: string, parts: readonly string[]) => {
  const document = await PDFDocument.create({ updateMetadata: false });
  document.setTitle(title);
  const [regular, bold] = await Promise.all([
    document.embedFont(StandardFonts.Helvetica),
    document.embedFont(StandardFonts.HelveticaBold),
  ]);
  const places = parts.map((part, index) => {
    const page = document.addPage([595.28, 841.89]);
    page.drawRectangle({
      x: 0,
      y: 822,
      width: 595.28,
      height: 20,
      color: ORANGE,
    });
    page.drawText(title, {
      x: 56,
      y: 780,
      size: 11,
      font: regular,
      color: GREY,
    });
    page.drawText(part, { x: 56, y: 730, size: 28, font: bold, color: INK });
    TEXT.forEach((line, row) =>
      page.drawText(line, {
        x: 56,
        y: 690 - row * 18,
        size: 12,
        font: regular,
        color: INK,
      }),
    );
    [5, 8, 6, 11, 9, 13].forEach((value, bar) => {
      const height = value * 14 + ((index * 23 + bar * 11) % 40);
      page.drawRectangle({
        x: 70 + bar * 76,
        y: 380,
        width: 48,
        height,
        color: bar % 2 ? GREY : ORANGE,
      });
    });
    page.drawText(String(index + 1), {
      x: 250,
      y: 170,
      size: 120,
      font: bold,
      color: rgb(0.9, 0.89, 0.88),
    });
    page.drawText(`Page ${index + 1} of ${parts.length}`, {
      x: 56,
      y: 48,
      size: 10,
      font: regular,
      color: GREY,
    });
    return {
      title: part,
      target: document.context.obj([page.ref, "Fit"]) as PDFArray,
      children: [],
    };
  });
  writeBookmarks(document, places);
  return saveDocument(document);
};

/** Which sample a tool wants: a report, a report with a letter, or one of the scans. */
export type SampleKind =
  "report" | "pair" | "photos" | "blanks" | "book" | "sides";

/** Makes sample files on the device. Scans are drawn, so they need no photo from anywhere. */
export const makeSample = async ({
  kind,
}: {
  kind: SampleKind;
}): Promise<OutputFile[]> => {
  const { makePhotoScan, makeBlankScan, makeBookScan, makeSideScans } =
    await import("./sample-scans");
  if (kind === "photos") return [await makePhotoScan()];
  if (kind === "blanks") return [await makeBlankScan()];
  if (kind === "book") return [await makeBookScan()];
  if (kind === "sides") return makeSideScans();
  const report = {
    name: "sample-report.pdf",
    data: await makeReport("Sample report", PARTS),
  };
  return kind === "report"
    ? [report]
    : [
        {
          name: "sample-cover.pdf",
          data: await makeReport("Sample cover letter", ["Cover letter"]),
        },
        report,
      ];
};
