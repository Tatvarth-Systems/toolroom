import { describe, expect, it } from "vitest";
import { read, utils } from "xlsx";

import { openOffice } from "../_kit/office";
import { sampleDocument, sampleWorkbook } from "../_kit/office-sample";
import type { PlacedFile } from "../_kit/types";
import { makeZip } from "../_kit/zip-write";
import { hasElement, isGuarded, withoutElement } from "./logic";
import { inspectWorkbooks, unprotectWorkbooks } from "./unprotect";

/** Packs parts as an Office file. */
const pack = async (files: readonly PlacedFile[], name: string) =>
  new File([(await makeZip({ files, name, compress: true })).data], name);

describe("withoutElement", () => {
  it("takes out only the element", () => {
    const rest = '<sheetData><c t="sheetProtection"/></sheetData>';
    for (const tag of [
      '<sheetProtection a="1>2"/>',
      "<sheetProtection a='1'></sheetProtection>",
      "<x:sheetProtection>\n</x:sheetProtection>",
    ])
      expect(withoutElement(`${rest}${tag}<b/>`, "sheetProtection")).toBe(
        `${rest}<b/>`,
      );
    expect(hasElement("<sheetProtectionX/>", "sheetProtection")).toBe(false);
  });

  it("is quick with a large sheet", () => {
    const rows = '<row r="1"><c r="A1"><v>1</v></c></row>'.repeat(300_000);
    const start = performance.now();
    expect(withoutElement(`${rows}<sheetProtection/>`, "sheetProtection")).toBe(
      rows,
    );
    expect(performance.now() - start).toBeLessThan(3000);
  });
});

describe("unprotectWorkbooks", () => {
  it("reports and takes off protection, and keeps the cells", async () => {
    const file = await pack(sampleWorkbook(), "Budget.xlsx");
    const { books } = await inspectWorkbooks({ files: [file] });
    expect(books[0]).toMatchObject({
      structure: true,
      writeLock: false,
      sheets: [
        { name: "Budget", protected: true, hidden: false },
        { name: "Margins", protected: false, hidden: true },
      ],
    });
    expect(isGuarded(books[0])).toBe(true);

    const { made } = await unprotectWorkbooks({ files: [file], show: false });
    expect(made[0].name).toBe("Budget-unprotected.xlsx");
    const again = await inspectWorkbooks({
      files: [new File([made[0].data], "a.xlsx")],
    });
    expect(isGuarded(again.books[0])).toBe(false);
    expect(again.books[0].sheets[1].hidden).toBe(true);
    const book = read(await made[0].data.arrayBuffer());
    expect(utils.sheet_to_json(book.Sheets.Budget, { header: 1 })).toEqual([
      ["Item", "Amount"],
      ["Train", 3200],
      ["Hotel", 9800],
      ["Food", 4500],
    ]);
  });

  it("shows hidden sheets on request", async () => {
    const file = await pack(sampleWorkbook(), "Budget.xlsx");
    const { made } = await unprotectWorkbooks({ files: [file], show: true });
    const office = await openOffice(made[0].data);
    expect(await (await office.read("xl/workbook.xml")).text()).not.toMatch(
      /hidden|Protection/,
    );
  });

  it("refuses other files", async () => {
    const file = await pack(sampleDocument([]), "a.docx");
    const { failed } = await unprotectWorkbooks({ files: [file], show: false });
    expect(failed[0].reason).toMatch(/isn't an Excel file/);
  });
});
