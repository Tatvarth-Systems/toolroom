import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";

import { qrGrid, qrRuns } from "@/lib/qr";

import { tidyText } from "./characters";
import type {
  DocumentView,
  Paper,
  ViewFact,
  ViewParty,
  ViewTable,
} from "./types";

/** Font files as binary strings, the form jsPDF embeds. */
export type PdfFonts = { regular: string; bold: string };

// Everything is in points; A4 is 595 × 842 and US Letter 612 × 792.
const MARGIN = 40;
const FOOTER = 34;
const GAP = 16;
/** Space on each side of the line between two documents on one page. */
const CUT_GAP = 12;
const FONT = "Inter";
const INK = "#1c1917";
const MUTED = "#57534e";
const LINE = "#d6d3d1";
const LINE_HEIGHT = 1.35;
/** Least height kept free for the signature block, and the part of it that can stay blank at the end. */
const SIGNATURE_ROOM = 96;
const SIGNATURE_SLACK = 20;

type TextStyle = {
  size?: number;
  bold?: boolean;
  color?: string;
  align?: "left" | "right" | "center";
};

/** Wraps a jsPDF document with the few drawing steps the documents need, keeping track of the page it is on. */
const createPen = (fonts: PdfFonts, paper: Paper = "a4") => {
  const doc = new jsPDF({
    unit: "pt",
    format: paper,
    compress: true,
    putOnlyUsedFonts: true,
  });
  doc.addFileToVFS("regular.ttf", fonts.regular);
  doc.addFont("regular.ttf", FONT, "normal");
  doc.addFileToVFS("bold.ttf", fonts.bold);
  doc.addFont("bold.ttf", FONT, "bold");
  const width = doc.internal.pageSize.getWidth();
  const bottom = doc.internal.pageSize.getHeight() - MARGIN - FOOTER;

  /** Sets the font, size and colour for what is drawn next. */
  const style = ({ size = 9, bold = false, color = INK }: TextStyle) => {
    doc.setFont(FONT, bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(color);
  };

  /** Breaks text into lines that fit a width. */
  const wrap = (text: string, maxWidth: number, options: TextStyle = {}) => {
    style(options);
    return doc.splitTextToSize(tidyText(text), maxWidth) as string[];
  };

  /** Draws text wrapped to a width and returns the y just below it. */
  const write = (
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    options: TextStyle = {},
  ): number => {
    if (!text) return y;
    const size = options.size ?? 9;
    const lines = wrap(text, maxWidth, options);
    doc.text(lines, x, y, {
      align: options.align ?? "left",
      baseline: "top",
      lineHeightFactor: LINE_HEIGHT,
    });
    return y + lines.length * size * LINE_HEIGHT;
  };

  /** Returns y, or the top of a new page when the next block wouldn't fit on this one. */
  const room = (y: number, height: number): number => {
    if (y + height <= bottom) return y;
    doc.addPage();
    return MARGIN;
  };

  return { doc, width, bottom, style, wrap, write, room };
};

type Pen = ReturnType<typeof createPen>;

/** Draws an image inside a box without stretching it and returns the height it took. */
const drawImage = (
  { doc }: Pen,
  image: string,
  x: number,
  y: number,
  maxWidth: number,
  maxHeight: number,
): number => {
  const { width, height } = doc.getImageProperties(image);
  const scale = Math.min(maxWidth / width, maxHeight / height);
  doc.addImage(image, x, y, width * scale, height * scale);
  return height * scale;
};

/** Draws a name and address block and returns the y below it. */
const drawParty = (
  pen: Pen,
  party: ViewParty,
  x: number,
  y: number,
  maxWidth: number,
): number => {
  let next = pen.write(party.heading, x, y, maxWidth, {
    size: 8,
    color: MUTED,
  });
  next = pen.write(party.name, x, next + 1, maxWidth, { size: 10, bold: true });
  for (const line of party.lines) next = pen.write(line, x, next, maxWidth);
  return next;
};

/** Draws label and value pairs, labels on the left and values after them, and returns the y below. */
const drawFacts = (
  pen: Pen,
  facts: readonly ViewFact[],
  x: number,
  y: number,
  labelWidth: number,
  valueWidth: number,
): number => {
  let next = y;
  for (const fact of facts) {
    const labelEnd = pen.write(fact.label, x, next, labelWidth, {
      color: MUTED,
    });
    const valueEnd = pen.write(fact.value, x + labelWidth, next, valueWidth);
    next = Math.max(labelEnd, valueEnd) + 1;
  }
  return next;
};

/** Draws a table whose heading repeats on every page and returns the y below it. */
const drawTable = (
  { doc, width }: Pen,
  table: ViewTable,
  y: number,
  options: { accent: string; size: number },
): number => {
  const inner = width - MARGIN * 2;
  autoTable(doc, {
    startY: y,
    margin: {
      top: MARGIN,
      left: MARGIN,
      right: MARGIN,
      bottom: MARGIN + FOOTER,
    },
    theme: "plain",
    rowPageBreak: "avoid",
    head: [
      table.columns.map((column) => ({
        content: column.label,
        styles: { halign: column.align },
      })),
    ],
    body: table.rows.map((row) =>
      table.columns.map((column) =>
        tidyText(
          column.key === "item" && row.details
            ? `${row.item}\n${row.details}`
            : row[column.key],
        ),
      ),
    ),
    styles: {
      font: FONT,
      fontSize: options.size,
      textColor: INK,
      cellPadding: { vertical: 4.5, horizontal: 5 },
      lineColor: LINE,
      lineWidth: { bottom: 0.5 },
      overflow: "linebreak",
      valign: "top",
    },
    headStyles: {
      fontStyle: "bold",
      fillColor: options.accent,
      textColor: "#ffffff",
      lineWidth: 0,
    },
    columnStyles: Object.fromEntries(
      table.columns.map((column, index) => [
        index,
        { halign: column.align, cellWidth: (column.width / 100) * inner },
      ]),
    ),
  });
  return (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable
    .finalY;
};

/** Draws the top of the document: logo and seller on the left, title and facts on the right. */
const drawHeader = (
  pen: Pen,
  view: DocumentView,
  copy: string,
  top: number,
): number => {
  const { doc, width } = pen;
  const factsX = width / 2 + 20;
  const factsWidth = width - MARGIN - factsX;

  let left = top;
  if (view.logo) left += drawImage(pen, view.logo, MARGIN, left, 170, 56) + 10;
  left = pen.write(view.seller.name, MARGIN, left, width / 2 - MARGIN, {
    size: 13,
    bold: true,
  });
  for (const line of view.seller.lines)
    left = pen.write(line, MARGIN, left, width / 2 - MARGIN);

  let right = pen.write(view.title, factsX, top, factsWidth, {
    size: 20,
    bold: true,
    color: view.accent,
  });
  right = pen.write(copy, factsX, right, factsWidth, { size: 8, color: MUTED });
  right = drawFacts(pen, view.facts, factsX, right + 6, 88, factsWidth - 88);

  const y = Math.max(left, right) + 10;
  doc.setDrawColor(view.accent);
  doc.setLineWidth(1.2);
  doc.line(MARGIN, y, width - MARGIN, y);
  return y + 12;
};

/** Draws the totals on the right with the amount in words beside them, and returns the y below both. */
const drawTotals = (pen: Pen, view: DocumentView, y: number): number => {
  if (view.totals.length === 0) return y;
  const { doc, width } = pen;
  const boxX = width - MARGIN - 230;
  const wordsWidth = boxX - MARGIN - 24;
  const wordLines = pen.wrap(view.words, wordsWidth).length + 1;
  const start = pen.room(
    y,
    Math.max(view.totals.length * 18, wordLines * 13) + 6,
  );

  let right = start;
  for (const total of view.totals) {
    const options = { size: total.strong ? 11 : 9, bold: total.strong };
    if (total.strong) {
      doc.setDrawColor(LINE);
      doc.setLineWidth(0.7);
      doc.line(boxX, right, width - MARGIN, right);
      right += 5;
    }
    const labelEnd = pen.write(total.label, boxX, right, 125, {
      ...options,
      color: total.strong ? INK : MUTED,
    });
    const valueEnd = pen.write(total.value, width - MARGIN, right, 120, {
      ...options,
      align: "right",
    });
    right = Math.max(labelEnd, valueEnd) + 3;
  }

  if (!view.words) return right;
  const left = pen.write("Amount in words", MARGIN, start, wordsWidth, {
    size: 8,
    color: MUTED,
  });
  return Math.max(right, pen.write(view.words, MARGIN, left + 1, wordsWidth));
};

/** Draws bank details and the UPI code on the left and the signature on the right, all on one page. */
const drawClosing = (pen: Pen, view: DocumentView, y: number): number => {
  if (view.signature.none && view.payment.length === 0 && !view.upi) return y;
  const { doc, width } = pen;
  const qrSize = 92;
  const bankHeight = view.payment.length * 14 + 18;
  const start = pen.room(
    y,
    Math.max(bankHeight, view.upi ? qrSize + 16 : 0, SIGNATURE_ROOM),
  );
  let end = start;

  let bankX = MARGIN;
  if (view.upi) {
    const grid = qrGrid(view.upi.link);
    const unit = qrSize / grid.length;
    doc.setFillColor("#000000");
    for (const run of qrRuns(grid)) {
      doc.rect(
        MARGIN + run.x * unit,
        start + run.y * unit,
        run.length * unit,
        unit,
        "F",
      );
    }
    end = pen.write(
      view.upi.caption,
      MARGIN + qrSize / 2,
      start + qrSize + 1,
      qrSize + 20,
      { size: 8, align: "center" },
    );
    bankX += qrSize + 18;
  }
  if (view.payment.length > 0) {
    const heading = pen.write("Pay to", bankX, start, 180, {
      size: 8,
      color: MUTED,
    });
    end = Math.max(
      end,
      drawFacts(
        pen,
        view.payment,
        bankX,
        heading + 1,
        74,
        // Without a signature beside it, a long IBAN fits on one line.
        view.signature.none ? 260 : 130,
      ),
    );
  }

  if (view.signature.none) return end;
  const signX = width - MARGIN;
  if (view.signature.stamp) {
    const side = 58;
    const stampX = signX - 170 - 16 - side;
    doc.setDrawColor(MUTED);
    doc.setLineWidth(0.5);
    doc.setLineDashPattern([3, 2], 0);
    doc.rect(stampX, start, side, side);
    doc.setLineDashPattern([], 0);
    pen.write("Revenue stamp", stampX + side / 2, start + 18, side - 8, {
      size: 8,
      color: MUTED,
      align: "center",
    });
    end = Math.max(end, start + side);
  }
  let sign = pen.write(view.signature.above, signX, start, 170, {
    align: "right",
  });
  if (view.signature.image) {
    const { width: w, height: h } = doc.getImageProperties(
      view.signature.image,
    );
    const scale = Math.min(140 / w, 46 / h);
    sign += 6;
    doc.addImage(
      view.signature.image,
      signX - w * scale,
      sign,
      w * scale,
      h * scale,
    );
    sign += h * scale + 6;
  } else {
    sign += 52;
  }
  sign = pen.write(view.signature.below, signX, sign, 170, {
    align: "right",
    color: MUTED,
  });
  return Math.max(end, sign);
};

/** Draws the place where the other side signs and returns the y below it. */
const drawCounterSign = (pen: Pen, text: string, y: number): number => {
  const start = pen.room(y, 64);
  const line = pen.write(text, MARGIN, start, 210) + 34;
  pen.doc.setDrawColor(MUTED);
  pen.doc.setLineWidth(0.5);
  pen.doc.line(MARGIN, line, MARGIN + 210, line);
  return pen.write("Name, signature and date", MARGIN, line + 4, 210, {
    size: 8,
    color: MUTED,
  });
};

/** Draws notes and terms line by line, so long terms can run on to another page. */
const drawNotes = (pen: Pen, view: DocumentView, y: number): number => {
  const inner = pen.width - MARGIN * 2;
  let next = y;
  for (const note of view.notes) {
    next = pen.room(next, 30);
    next = pen.write(note.heading, MARGIN, next, inner, {
      size: 8,
      color: MUTED,
    });
    for (const line of pen.wrap(note.text, inner)) {
      next = pen.room(next, 13);
      next = line ? pen.write(line, MARGIN, next, inner) : next + 12;
    }
    next += 8;
  }
  return next;
};

/** Draws one complete copy of the document from `start` down the current page, and returns the y below it. */
const drawCopy = (
  pen: Pen,
  view: DocumentView,
  copy: string,
  start: number,
): number => {
  const inner = pen.width - MARGIN * 2;
  const top = view.banner
    ? pen.write(view.banner, MARGIN, start, inner, { size: 8, bold: true }) + 8
    : start;
  let y = drawHeader(pen, view, copy, top);

  if (view.parties.length > 0) {
    const column = inner / view.parties.length;
    y =
      Math.max(
        ...view.parties.map((party, index) =>
          drawParty(pen, party, MARGIN + index * column, y, column - 16),
        ),
      ) + GAP;
  }
  if (view.statement)
    y = pen.write(view.statement, MARGIN, y, inner, { size: 10.5 }) + GAP;
  if (view.items)
    y = drawTable(pen, view.items, y, { accent: view.accent, size: 8.5 }) + GAP;
  if (view.totals.length > 0) y = drawTotals(pen, view, y) + GAP;
  if (view.taxTable) {
    y = pen.room(y, 60);
    y = drawTable(pen, view.taxTable, y, { accent: MUTED, size: 8 }) + GAP;
  }
  y = drawNotes(pen, view, y);
  if (view.disclaimer) {
    y = pen.room(y, 24);
    y =
      pen.write(view.disclaimer, MARGIN, y, inner, { size: 8, color: MUTED }) +
      GAP;
  }
  y = drawClosing(pen, view, y);
  return view.counterSign ? drawCounterSign(pen, view.counterSign, y + GAP) : y;
};

/** One document to draw, with the label of its copy. */
type Part = { view: DocumentView; copy: string };

/** Draws several short documents one below another, with a line to cut along, moving to a new page when one wouldn't fit. */
const drawStack = (pen: Pen, parts: readonly Part[], fonts: PdfFonts) => {
  // Drawn on spare paper first: a receipt split over two pages is no use to anyone.
  const spare = createPen(fonts, parts[0].view.paper);
  /** Finds how tall a document is, or Infinity when it needs more than a page. */
  const measure = ({ view, copy }: Part): number => {
    spare.doc.addPage();
    const page = spare.doc.getNumberOfPages();
    const end = drawCopy(spare, view, copy, MARGIN);
    return spare.doc.getNumberOfPages() > page ? Infinity : end - MARGIN;
  };
  let y = MARGIN;
  parts.forEach((part, index) => {
    if (index > 0) {
      if (y + CUT_GAP * 2 + measure(part) + SIGNATURE_SLACK <= pen.bottom) {
        const { doc, width } = pen;
        doc.setDrawColor(MUTED);
        doc.setLineWidth(0.5);
        doc.setLineDashPattern([3, 3], 0);
        doc.line(MARGIN, y + CUT_GAP, width - MARGIN, y + CUT_GAP);
        doc.setLineDashPattern([], 0);
        y += CUT_GAP * 2;
      } else {
        pen.doc.addPage();
        y = MARGIN;
      }
    }
    y = drawCopy(pen, part.view, part.copy, y);
  });
};

/**
 * Builds the PDF, with real text that can be selected and searched. One document gets a run of pages
 * per copy; several short ones, such as a year of receipts, share pages where they fit.
 */
export const renderPdf = (
  views: readonly DocumentView[],
  copies: readonly string[],
  fonts: PdfFonts,
): jsPDF => {
  const pen = createPen(fonts, views[0].paper);
  const { doc, width } = pen;
  const { footer } = views[0];
  doc.setProperties({ title: tidyText(footer) });
  const parts = views.flatMap((view) => copies.map((copy) => ({ view, copy })));
  const runs = views.length > 1 ? [parts] : parts.map((part) => [part]);

  runs.forEach((run, index) => {
    if (index > 0) doc.addPage();
    const first = doc.getNumberOfPages();
    if (run.length > 1) drawStack(pen, run, fonts);
    else drawCopy(pen, run[0].view, run[0].copy, MARGIN);
    const last = doc.getNumberOfPages();
    const footerY = doc.internal.pageSize.getHeight() - MARGIN - 8;
    for (let page = first; page <= last; page++) {
      doc.setPage(page);
      pen.write(footer, MARGIN, footerY, width / 2, {
        size: 8,
        color: MUTED,
      });
      pen.write(
        `Page ${page - first + 1} of ${last - first + 1}`,
        width - MARGIN,
        footerY,
        120,
        { size: 8, color: MUTED, align: "right" },
      );
    }
  });
  return doc;
};
