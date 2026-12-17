import { describe, expect, it } from "vitest";

import { config as invoice } from "../gst-invoice-generator/config";
import { config } from "../packing-slip-generator/config";
import { findProblems } from "./checks";
import { parseDraft } from "./draft";
import { countBoxes, readPacking } from "./packing";
import { convertTo, tradeKind } from "./trade";
import type { DraftLine } from "./types";
import { buildView } from "./view";

const { example } = config;

/** Makes one line for each box entry. */
const inBoxes = (...boxes: string[]): DraftLine[] =>
  boxes.map((box) => ({ ...example.lines[0], box }));

describe("countBoxes", () => {
  it("counts ranges and lists, and a shared box once", () => {
    expect(countBoxes(inBoxes("1-5", "6", "6"))).toBe(6);
    expect(countBoxes(inBoxes("2, 4", "04", "3 to 5"))).toBe(4);
    expect(countBoxes(inBoxes("Crate A", "crate a", ""))).toBe(1);
  });

  it("takes a nonsense range as one label instead of freezing", () => {
    expect(countBoxes(inBoxes("1-999999"))).toBe(1);
    expect(countBoxes(inBoxes("9-2"))).toBe(1);
  });
});

describe("packing slip", () => {
  it("adds up the example the page describes", () => {
    expect(readPacking(example)).toEqual({
      boxes: 6,
      quantity: 552,
      netWeight: 88.3,
    });
    expect(findProblems(config, example)).toEqual([]);
  });

  it("never shows a price, even one that came from an invoice", () => {
    const draft = parseDraft(
      convertTo(config, "").convert(invoice.example, "2026-12-17"),
    )!;
    const view = buildView(config, draft);
    expect(draft.reference).toBe("INV/26-27/001");
    const { columns, rows } = view.items!;
    const shown = rows.flatMap((row) => columns.map(({ key }) => row[key]));
    expect(JSON.stringify([shown, view.totals])).not.toMatch(/18\.5|4,500|₹/);
    expect(view.words).toBe("");
    expect(view.upi).toBeUndefined();
    expect(columns.map(({ key }) => key)).toEqual([
      "index",
      "item",
      "code",
      "quantity",
    ]);
  });

  it("leaves out the total quantity when units differ", () => {
    const lines = [example.lines[0], { ...example.lines[1], unit: "rolls" }];
    expect(readPacking({ ...example, lines }).quantity).toBeUndefined();
  });

  it("asks an export list for boxes and both weights, and catches a gross weight below net", () => {
    const bare = {
      ...example,
      variant: "list",
      grossWeight: "",
      lines: example.lines.map((line) => ({ ...line, box: "", weight: "" })),
    };
    expect(findProblems(config, bare)).toHaveLength(2);
    expect(findProblems(config, { ...example, grossWeight: "50" })[0]).toMatch(
      /less than the net/,
    );
    expect(buildView(config, bare).title).toBe("Packing List");
  });

  it("opens drafts saved before boxes and weights existed", () => {
    const { box, weight, ...line } = example.lines[0];
    expect(box && weight).toBeTruthy();
    const restored = tradeKind(config).restore(
      { ...example, grossWeight: undefined, lines: [line] },
      "2026-12-17",
    );
    expect(restored?.lines[0]).toMatchObject({ box: "", weight: "" });
    expect(restored?.grossWeight).toBe("");
  });
});
