import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { config as creditNote } from "../credit-note-generator/config";
import { config as challan } from "../delivery-challan-generator/config";
import { config } from "../gst-invoice-generator/config";
import { kind as receipt } from "../payment-receipt-generator/kind";
import { config as proforma } from "../proforma-invoice-generator/config";
import { config as order } from "../purchase-order-generator/config";
import { config as quotation } from "../quotation-generator/config";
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
    expect(renderPdf(example, [""], fonts).getNumberOfPages()).toBe(1);
    expect(renderPdf(example, ["A", "B", "C"], fonts).getNumberOfPages()).toBe(
      3,
    );
  });

  it("fits every other document's example on one page, in letters it can draw", () => {
    const views = [
      ...[quotation, proforma, order, creditNote, challan].map((other) =>
        buildView(other, other.example),
      ),
      receipt.view(receipt.example),
      slip.view(slip.example),
    ];
    for (const view of views) {
      expect(undrawable(view)).toEqual([]);
      expect(renderPdf(view, [""], fonts).getNumberOfPages()).toBe(1);
    }
  });

  it("runs long documents over several pages", () => {
    const lines = Array.from({ length: 60 }, (_, index) => ({
      ...config.example.lines[0],
      id: String(index + 1),
    }));
    const view = buildView(config, { ...config.example, lines });
    expect(renderPdf(view, [""], fonts).getNumberOfPages()).toBeGreaterThan(2);
  });

  it("has a glyph for exactly the characters undrawable() lets through", () => {
    const doc = renderPdf(example, [""], fonts);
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
