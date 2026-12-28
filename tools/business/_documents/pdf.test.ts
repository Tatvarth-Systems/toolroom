import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { exampleFor } from "../_billing/draft";
import { billingView } from "../_billing/view";
import { kind as customs } from "../commercial-invoice-generator/kind";
import { config as creditNote } from "../credit-note-generator/config";
import { config as challan } from "../delivery-challan-generator/config";
import { config as estimate } from "../estimate-generator/config";
import { kind as expenses } from "../expense-report-generator/kind";
import { config } from "../gst-invoice-generator/config";
import { config as billing } from "../invoice-generator/config";
import { config as packing } from "../packing-slip-generator/config";
import { kind as receipt } from "../payment-receipt-generator/kind";
import { config as proforma } from "../proforma-invoice-generator/config";
import { config as order } from "../purchase-order-generator/config";
import { config as quotation } from "../quotation-generator/config";
import { kind as rent } from "../rent-receipt-generator/kind";
import { kind as slip } from "../salary-slip-generator/kind";
import { undrawable } from "./characters";
import { renderPdf } from "./pdf";
import { buildView } from "./view";

/** Reads an embedded font the way the browser hands it to jsPDF. */
const font = (name: string): string =>
  readFileSync(
    fileURLToPath(new URL(`./fonts/${name}.ttf`, import.meta.url)),
    "latin1",
  );

const fonts = { regular: font("inter-regular"), bold: font("inter-semibold") };
const example = buildView(config, config.example);

type FontMetadata = { characterToGlyph: (code: number) => number };

describe("renderPdf", () => {
  it("fits the example on one page per copy", () => {
    expect(renderPdf([example], [""], fonts).getNumberOfPages()).toBe(1);
    expect(
      renderPdf([example], ["A", "B", "C"], fonts).getNumberOfPages(),
    ).toBe(3);
  });

  it("fits every other document's example on one page, in letters it can draw", () => {
    const views = [
      ...[quotation, proforma, order, creditNote, challan, packing].map(
        (other) => buildView(other, other.example),
      ),
      receipt.view(receipt.example),
      slip.view(slip.example),
      expenses.view(expenses.example),
    ];
    for (const view of views) {
      expect(undrawable(view)).toEqual([]);
      expect(renderPdf([view], [""], fonts).getNumberOfPages()).toBe(1);
    }
  });

  it("fits invoices, estimates and customs papers on one page of A4 or Letter", () => {
    const drafts = ["USD", "GBP"].flatMap((currency) =>
      [billing, estimate].map((other) =>
        billingView(other, exampleFor(other, currency, "2026-12-29")),
      ),
    );
    for (const view of [...drafts, customs.view(customs.example)]) {
      const doc = renderPdf([view], [""], fonts);
      expect(doc.getNumberOfPages()).toBe(1);
      expect(Math.round(doc.internal.pageSize.getWidth())).toBe(
        view.paper === "letter" ? 612 : 595,
      );
    }
  });

  it("puts three rent receipts on a page and never splits one", () => {
    const year = { ...rent.example, from: "2026-04", to: "2027-03" };
    const pages = rent.pages!(year);
    expect(pages).toHaveLength(12);
    expect(renderPdf(pages, [""], fonts).getNumberOfPages()).toBe(4);
    const notes = "A long note. ".repeat(120);
    const long = rent.pages!({ ...year, notes });
    expect(renderPdf(long, [""], fonts).getNumberOfPages()).toBe(12);
  });

  it("runs long documents over several pages", () => {
    const lines = Array.from({ length: 60 }, (_, index) => ({
      ...config.example.lines[0],
      id: String(index + 1),
    }));
    const view = buildView(config, { ...config.example, lines });
    expect(renderPdf([view], [""], fonts).getNumberOfPages()).toBeGreaterThan(
      2,
    );
  });

  it("has a glyph for exactly the characters undrawable() lets through", () => {
    const doc = renderPdf([example], [""], fonts);
    for (const style of ["normal", "bold"]) {
      const { metadata } = doc.setFont("Inter", style).getFont() as unknown as {
        metadata: FontMetadata;
      };
      const wrong: string[] = [];
      for (let code = 0x21; code < 0x3000; code++) {
        // Characters tidyText() removes or turns into spaces never reach the font.
        if (code >= 0x7f && code <= 0xa0) continue;
        if (code === 0xad || (code >= 0x2000 && code <= 0x200d)) continue;
        if ([0x202f, 0x205f, 0x2060].includes(code)) continue;
        const character = String.fromCharCode(code);
        if (character.normalize("NFC") !== character) continue;
        const allowed =
          undrawable({ ...example, words: character }).length === 0;
        if (allowed !== metadata.characterToGlyph(code) > 0)
          wrong.push(code.toString(16));
      }
      expect(wrong).toEqual([]);
    }
  });
});
