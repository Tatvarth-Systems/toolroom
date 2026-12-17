import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { layoutPicture, toSvg } from "./label";
import {
  findLabelProblem,
  layoutFor,
  MAX_ROWS,
  placeLabel,
  readList,
  readPaper,
  readProduct,
  type PaperForm,
} from "./logic";
import { renderLabels } from "./pdf";

const SHEET: PaperForm = {
  kind: "sheet",
  columns: "3",
  rows: "8",
  margin: "8",
  gap: "2",
  skip: "",
  width: "50",
  height: "25",
  copies: "1",
  outline: false,
};

/** Reads an embedded font the way the browser hands it to jsPDF. */
const font = (name: string): string =>
  readFileSync(
    fileURLToPath(new URL(`../_documents/fonts/${name}.ttf`, import.meta.url)),
    "latin1",
  );
const fonts = { regular: font("inter-regular"), bold: font("inter-semibold") };
const ean = readProduct(
  { code: "9501101530003", name: "Soap & Co <1>", price: "45" },
  "ean13",
).entry!;

describe("readList", () => {
  it("reads typed and pasted rows, keeping commas in names", () => {
    const text =
      "SKU, Name, Price\nA-1, Carton, 3-ply, 18.5\n\nB-2\tTape, 48 mm\t1,200\nC-3, Rope\nD-4";
    const { rows } = readList(text, "code128");
    expect(
      rows.map(({ line, code, entry }) => [
        line,
        code,
        entry?.name,
        entry?.price,
      ]),
    ).toEqual([
      [2, "A-1", "Carton, 3-ply", "₹18.50"],
      [4, "B-2", "Tape, 48 mm", "₹1,200"],
      [5, "C-3", "Rope", ""],
      [6, "D-4", "", ""],
    ]);
  });

  it("explains bad rows and keeps the good ones", () => {
    const { rows } = readList("9501101530003\n9501101530004", "ean13");
    expect(rows[0].entry).toBeDefined();
    expect(rows[1].problem).toMatch(/should be 3/);
    expect(readList("x\n".repeat(MAX_ROWS + 3), "code128").skipped).toBe(3);
  });
});

describe("paper", () => {
  it("divides an A4 sheet and moves on past used labels", () => {
    const { paper } = readPaper({ ...SHEET, skip: "23" });
    expect(paper!.label.width).toBeCloseTo(63.33, 2);
    expect(paper!.label.height).toBeCloseTo(33.375, 3);
    expect(placeLabel(0, paper!).page).toBe(0);
    expect(placeLabel(1, paper!)).toEqual({ page: 1, x: 8, y: 8 });
  });

  it("refuses sizes that can't work", () => {
    expect(readPaper({ ...SHEET, columns: "2.5" }).errors.columns).toMatch(
      /whole number/,
    );
    expect(readPaper({ ...SHEET, rows: "" }).paper).toBeUndefined();
    expect(readPaper({ ...SHEET, skip: "24" }).errors.skip).toMatch(/only 24/);
    expect(
      readPaper({ ...SHEET, kind: "roll", width: "5" }).errors.width,
    ).toMatch(/20 to 150/);
  });

  it("uses whole printer dots on a roll, and warns when bars get too thin", () => {
    /** Checks the example on a roll of the given width. */
    const on = (width: string) => {
      const paper = readPaper({ ...SHEET, kind: "roll", width }).paper!;
      const layout = layoutFor(ean, paper);
      return [layout.module, findLabelProblem(ean, layout, "roll")] as const;
    };
    expect(on("50")).toEqual([0.375, undefined]);
    expect(on("38")).toEqual([0.25, undefined]);
    expect(on("25")[1]).toMatch(/at least 29 mm wide/);
    expect(on("29")).toEqual([0.25, undefined]);
  });
});

describe("output", () => {
  it("starts and ends every bar of a roll label on a printer dot", () => {
    for (const width of ["29", "38", "50", "51"]) {
      const { paper } = readPaper({ ...SHEET, kind: "roll", width });
      for (const bar of layoutFor(ean, paper!).bars) {
        expect((bar.x / 0.125) % 1).toBeCloseTo(0, 6);
        expect((bar.width / 0.125) % 1).toBeCloseTo(0, 6);
      }
    }
  });

  it("keeps everything inside the label", () => {
    const { paper } = readPaper({ ...SHEET, kind: "roll" });
    const { bars, texts, width, height } = layoutFor(ean, paper!);
    for (const bar of bars) {
      expect(bar.x).toBeGreaterThan(0);
      expect(bar.x + bar.width).toBeLessThan(width);
      expect(bar.y + bar.height).toBeLessThan(height);
    }
    for (const text of texts) expect(text.y).toBeLessThan(height);
  });

  it("writes an SVG at real size with names made safe", () => {
    const svg = toSvg(layoutPicture(ean));
    expect(svg).toContain('width="37.29mm"');
    expect(svg).toContain("Soap &amp; Co &lt;1&gt;");
  });

  it("makes PDF pages the size of the paper", () => {
    const sheet = readPaper({ ...SHEET, copies: "25" }).paper!;
    const doc = renderLabels([ean], sheet, fonts);
    expect(doc.getNumberOfPages()).toBe(2);
    expect(doc.internal.pageSize.getWidth()).toBeCloseTo(210, 0);
    const roll = readPaper({ ...SHEET, kind: "roll", copies: "3" }).paper!;
    const labels = renderLabels([ean], roll, fonts);
    expect(labels.getNumberOfPages()).toBe(3);
    for (const page of [1, 3]) {
      const { pageContext } = labels.getPageInfo(page) as unknown as {
        pageContext: {
          mediaBox: { topRightX: number; topRightY: number };
        };
      };
      expect(pageContext.mediaBox.topRightX).toBeCloseTo(141.73, 1);
      expect(pageContext.mediaBox.topRightY).toBeCloseTo(70.87, 1);
    }
  });
});
