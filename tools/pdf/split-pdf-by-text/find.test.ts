import { describe, expect, it } from "vitest";

import type { PageText, Piece } from "../_kit/page-text";
import {
  groupPages,
  hasText,
  nameFile,
  readRows,
  suggestLabels,
  textInside,
  valueAfter,
} from "./find";

/** Makes a page from texts with their place, in letters 5 points wide and 10 high. */
const pageOf = (...texts: [string, number, number][]): PageText => ({
  width: 600,
  height: 800,
  across: [],
  down: [],
  layers: [
    {
      angle: 0,
      pieces: texts.map(([text, left, baseline]): Piece => ({
        text,
        left,
        right: left + text.length * 5,
        baseline,
        size: 10,
      })),
    },
  ],
});

describe("valueAfter", () => {
  /** Looks up a label on a page. */
  const look = (label: string, ...texts: Parameters<typeof pageOf>) =>
    valueAfter(readRows(pageOf(...texts)), label);

  it("reads what stands behind a label", () => {
    expect(look("employee id", ["Employee ID: E-1001", 50, 100])).toBe(
      "E-1001",
    );
    expect(look("Invoice no.", ["Invoice No. 2026/014", 50, 100])).toBe(
      "2026/014",
    );
    expect(look("Name", ["Name: Asha Rao Department: Sales", 50, 100])).toBe(
      "Asha Rao",
    );
  });

  it("reads the next column or the row below", () => {
    expect(
      look("Employee ID", ["Employee ID:", 50, 100], ["E-7", 200, 100]),
    ).toBe("E-7");
    expect(
      look(
        "Invoice",
        ["Invoice", 50, 100],
        ["Date", 200, 100],
        ["A-17", 50, 114],
        ["3 May", 200, 114],
      ),
    ).toBe("A-17");
  });

  it("only takes whole words", () => {
    expect(look("ID", ["Paid: 400", 50, 100], ["ID: 7", 50, 120])).toBe("7");
    expect(look("ID", ["Paid: 400", 50, 100])).toBeUndefined();
  });
});

describe("textInside", () => {
  it("takes the words in an area, even from the middle of a line", () => {
    const page = pageOf(["Payslip E-1001 May", 50, 100], ["Other", 50, 400]);
    expect(
      textInside(page, { left: 0.14, top: 0.1, right: 0.21, bottom: 0.15 }),
    ).toBe("E-1001");
  });
});

describe("hasText and suggestLabels", () => {
  it("ignores spaces and capitals", () => {
    const rows = readRows(pageOf(["PAGE 1", 50, 100], ["of 2", 90, 100]));
    expect(hasText(rows, "page 1 of")).toBe(true);
    expect(hasText(rows, "page 2")).toBe(false);
    expect(hasText(rows, " ")).toBe(false);
  });

  it("doesn't take page 10 for page 1", () => {
    expect(hasText(readRows(pageOf(["Page 10", 50, 100])), "page 1")).toBe(
      false,
    );
    expect(
      hasText(readRows(pageOf(["Page 10, page 1", 50, 100])), "page 1"),
    ).toBe(true);
  });

  it("offers labels whose values change, numbers first", () => {
    const pages = [1, 2, 3].map((id) =>
      readRows(
        pageOf(
          ["Company: Sample", 50, 60],
          [`Name: Person ${"abc"[id - 1]}`, 50, 80],
          [`Employee ID: ${id}`, 50, 100],
        ),
      ),
    );
    expect(suggestLabels(pages)).toEqual(["Employee ID", "Name"]);
  });
});

describe("groupPages", () => {
  const values = ["A", undefined, "a ", "B", "A"];

  it("keeps runs together and pages without a text with the one before", () => {
    expect(groupPages(values, { gather: false })).toEqual([
      { value: "A", pages: [0, 1, 2] },
      { value: "B", pages: [3] },
      { value: "A", pages: [4] },
    ]);
  });

  it("gathers pages that are apart", () => {
    expect(groupPages([...values, undefined], { gather: true })).toEqual([
      { value: "A", pages: [0, 1, 2, 4, 5] },
      { value: "B", pages: [3] },
    ]);
  });

  it("starts anew on every page with the text, and keeps pages before the first", () => {
    expect(
      groupPages([undefined, "X", "X", undefined], {
        gather: false,
        starts: true,
      }),
    ).toEqual([
      { value: undefined, pages: [0] },
      { value: "X", pages: [1] },
      { value: "X", pages: [2, 3] },
    ]);
  });
});

describe("nameFile", () => {
  it("fills the pattern and keeps names valid", () => {
    const base = { number: 3, count: 12, original: "Payroll.pdf" };
    expect(nameFile("{text}", { ...base, value: "2026/014" })).toBe(
      "2026-014.pdf",
    );
    expect(nameFile("{number} {text} {file}", { ...base, value: "Asha" })).toBe(
      "03 Asha Payroll.pdf",
    );
    expect(nameFile("{text}", base)).toBe("Payroll 03.pdf");
    expect(nameFile("  ", base)).toBe("Payroll 03.pdf");
  });
});
