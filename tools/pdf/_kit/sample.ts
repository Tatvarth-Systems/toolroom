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

const ARTICLE = [
  "Printed journals leave a lot of white around the text. It gives",
  "your thumbs a place to rest and leaves room for the binding.",
  "On a small screen the same space only makes the letters tiny.",
  "Trim it away, and each line becomes wider and easier to read.",
  "Odd and even pages have their wide edge on different sides.",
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

/** Makes an article with wide white edges, which change sides like in a printed journal. */
const makeArticle = async (): Promise<OutputFile> => {
  const document = await PDFDocument.create({ updateMetadata: false });
  document.setTitle("Sample article");
  const [regular, bold] = await Promise.all([
    document.embedFont(StandardFonts.TimesRoman),
    document.embedFont(StandardFonts.TimesRomanBold),
  ]);
  for (let index = 0; index < 4; index += 1) {
    const page = document.addPage([595.28, 841.89]);
    const left = index % 2 ? 105 : 150;
    page.drawText(index ? `Part ${index + 1}` : "Why margins are wide", {
      x: left,
      y: 690,
      size: index ? 15 : 21,
      font: bold,
      color: INK,
    });
    for (let row = 0; row < 26; row += 1)
      if (row % 7 !== 6)
        page.drawText(ARTICLE[(row + index * 3) % ARTICLE.length], {
          x: left,
          y: 655 - row * 17,
          size: 12,
          font: regular,
          color: INK,
        });
    page.drawText(String(index + 1), {
      x: left + 165,
      y: 175,
      size: 11,
      font: regular,
      color: GREY,
    });
  }
  return { name: "sample-article.pdf", data: await saveDocument(document) };
};

/** Makes A4 pages with a shipping label on top and an invoice below, as online shops send them. */
const makeLabels = async (): Promise<OutputFile> => {
  const document = await PDFDocument.create({ updateMetadata: false });
  document.setTitle("Sample shipping labels");
  const [regular, bold] = await Promise.all([
    document.embedFont(StandardFonts.Helvetica),
    document.embedFont(StandardFonts.HelveticaBold),
  ]);
  const orders = [
    ["A. Sample", "12 Example Street", "SAMPLE 1001"],
    ["B. Sample", "7 Test Lane, 2nd floor", "SAMPLE 1002"],
    ["C. Sample", "Plot 40, Demo Road", "SAMPLE 1003"],
  ];
  for (const [person, street, code] of orders) {
    const page = document.addPage([595.28, 841.89]);
    /** Writes one line. */
    const put = (
      text: string,
      x: number,
      y: number,
      size = 10,
      font = regular,
    ) => page.drawText(text, { x, y, size, font, color: INK });
    const [left, bottom] = [165, 440];
    page.drawRectangle({
      x: left,
      y: bottom,
      width: 265,
      height: 375,
      borderColor: INK,
      borderWidth: 1.2,
    });
    put("PREPAID", left + 14, 785, 20, bold);
    put("Not a real shipment", left + 150, 789, 10);
    put("Ship to", left + 14, 755, 9);
    put(person, left + 14, 738, 14, bold);
    put(street, left + 14, 721, 12);
    put("Sample City 000000", left + 14, 705, 12);
    let x = left + 22;
    // Bars that look like a barcode but hold nothing.
    for (let bar = 0; x < left + 240; bar += 1) {
      const width = 1 + ((bar * 7 + code.charCodeAt(9 + (bar % 2))) % 3);
      page.drawRectangle({ x, y: 580, width, height: 90, color: INK });
      x += width + 1 + ((bar * 5) % 3);
    }
    put(code, left + 85, 562, 12, bold);
    put("From: Sample Shop, 1 Demo Market, Sample City", left + 14, 520, 9);
    put("Weight 0.4 kg    1 of 1", left + 14, 504, 9);
    page.drawLine({
      start: { x: 20, y: 420 },
      end: { x: 575, y: 420 },
      dashArray: [6, 5],
      thickness: 0.8,
      color: GREY,
    });
    put("Tax invoice", 40, 385, 16, bold);
    put(`Order ${code}`, 40, 365);
    ["Cotton shirt, blue", "Delivery", "Total"].forEach((item, row) => {
      put(item, 40, 325 - row * 20, 10, row === 2 ? bold : regular);
      put(["499.00", "40.00", "539.00"][row], 500, 325 - row * 20);
    });
  }
  return { name: "sample-labels.pdf", data: await saveDocument(document) };
};

/** Which sample a tool wants: a report, a report with a letter, labels, or one of the scans. */
export type SampleKind =
  | "report"
  | "pair"
  | "photos"
  | "blanks"
  | "book"
  | "sides"
  | "labels"
  | "article";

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
  if (kind === "article") return [await makeArticle()];
  if (kind === "labels") return [await makeLabels()];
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
