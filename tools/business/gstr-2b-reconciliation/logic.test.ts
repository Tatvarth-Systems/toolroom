import { describe, expect, it } from "vitest";

import { parseCsv } from "@/tools/data/_table/csv";

import { findLayout } from "../_match/columns";
import {
  coreNumber,
  GST_FIELDS,
  matchDocs,
  missingBySupplier,
  readDocs,
  readPortalJson,
  similarNumbers,
} from "./logic";
import { SAMPLE_BOOKS, SAMPLE_PORTAL } from "./sample";

const A = "27AAPFU0939F1ZV";
const B = "29AABCT1332L1ZT";
const HEAD =
  "GSTIN,Supplier,Invoice No,Invoice Date,Taxable Value,IGST,CGST,SGST,Type,ITC availability";

/** Reads a small list. */
const docs = (side: "books" | "portal", ...lines: string[]) => {
  const sheet = { name: "x", rows: parseCsv([HEAD, ...lines].join("\n")).rows };
  return readDocs([{ sheet, layout: findLayout(sheet, GST_FIELDS) }], side)
    .docs;
};

/** Matches two small lists and shortens the answer. */
const match = (books: string[], portal: string[]) =>
  matchDocs(docs("books", ...books), docs("portal", ...portal), 100).map(
    ({ status, why }) => [status, why],
  );

describe("coreNumber", () => {
  it.each([
    ["GST/2026-27/0042", "42"],
    ["0042/26-27", "42"],
    ["GST/2627/0042", "42"],
    ["INV202627-42", "42"],
    ["42", "42"],
    ["INV-2026", "2026"],
    ["A/25/31", "31"],
  ])("finds the running number of %s", (number, core) => {
    expect(coreNumber(number)).toBe(core);
  });
});

describe("similarNumbers", () => {
  it("sees one wrong character, but not another invoice", () => {
    expect(similarNumbers("INV-O15A", "INV-015A")).toBe(true);
    expect(similarNumbers("INV-1015", "INV-2388")).toBe(false);
  });
});

describe("matchDocs", () => {
  it("matches in spite of signs, case, paise and date style", () => {
    expect(
      match(
        [`${A},Acme,inv/001,01/11/2026,"1,000",0,90,90,,`],
        [`${A},ACME,INV-001,2026-11-01,1000.40,0,90.04,90.04,,Yes`],
      ),
    ).toEqual([["matched", ""]]);
  });

  it("adds up an invoice split by tax rate", () => {
    expect(
      match(
        [
          `${A},Acme,7,01/11/2026,1000,0,90,90,,`,
          `${A},Acme,7,01/11/2026,500,0,12.5,12.5,,`,
        ],
        [`${A},Acme,7,01/11/2026,1500,0,102.5,102.5,,`],
      ),
    ).toEqual([["matched", ""]]);
  });

  it("says when an invoice was entered twice", () => {
    const line = `${A},Acme,7,01/11/2026,1000,0,90,90,,`;
    expect(match([line, line], [line])).toEqual([
      ["amount", "Entered twice in your books"],
    ]);
  });

  it("explains other amounts and swapped tax", () => {
    expect(
      match(
        [
          `${A},Acme,7,01/11/2026,1000,0,90,90,,`,
          `${A},Acme,8,01/11/2026,1000,180,0,0,,`,
        ],
        [
          `${A},Acme,7,03/11/2026,1000,0,60,60,,`,
          `${A},Acme,8,01/11/2026,1000,0,90,90,,`,
        ],
      ),
    ).toEqual([
      ["amount", "Tax is ₹60 more in your books. Dates differ"],
      [
        "amount",
        "Same total, but IGST and CGST/SGST are swapped or split differently",
      ],
    ]);
  });

  it("proposes pairs with another number or another GSTIN of the supplier", () => {
    const other = `07${A.slice(2, 14)}5`;
    expect(
      match(
        [
          `${A},Acme,42,01/11/2026,1000,0,90,90,,`,
          `${A},Acme,PO-9,05/11/2026,700,0,63,63,,`,
          `${B},Bolt,B-77,05/11/2026,300,54,0,0,,`,
          `${A},Acme,A-15,09/11/2026,200,36,0,0,,`,
        ],
        [
          `${A},Acme,GST/2026-27/0042,01/11/2026,1000,0,90,90,,`,
          `${A},Acme,X81,07/11/2026,700,0,63,63,,`,
          `${other},Acme,A-15,09/11/2026,200,36,0,0,,`,
        ],
      ),
    ).toEqual([
      ["check", "Number is written differently"],
      ["check", "Same amounts and nearly the same date, but another number"],
      ["check", "Billed from another GSTIN of the same supplier"],
      ["books-only", "Not in GSTR-2B"],
    ]);
  });

  it("matches a debit note in the books with the supplier's credit note", () => {
    const books = docs(
      "books",
      `${A},Acme,CN-1,01/11/2026,100,0,9,9,Debit Note,`,
    );
    expect(books[0].tax).toBe(-1_800);
    const portal = docs(
      "portal",
      `${A},Acme,CN-1,01/11/2026,100,0,9,9,Credit Note,`,
    );
    expect(matchDocs(books, portal, 100)[0].status).toBe("matched");
    const raised = docs(
      "portal",
      `${A},Acme,CN-1,01/11/2026,100,0,9,9,Debit Note,`,
    );
    expect(raised[0].tax).toBe(1_800);
    expect(matchDocs(books, raised, 100)[0].status).toBe("matched");
  });

  it("marks credit the portal doesn't allow", () => {
    const line = `${A},Acme,7,01/11/2026,1000,0,90,90,,No`;
    expect(match([line], [line])).toEqual([
      ["matched", "The portal allows no credit"],
    ]);
  });

  it("uses every document once", () => {
    const books = Array.from(
      { length: 40 },
      (_, index) => `${A},Acme,${index + 1},01/11/2026,1000,0,90,90,,`,
    );
    const pairs = matchDocs(
      docs("books", ...books),
      docs("portal", ...books.slice(5)),
      100,
    );
    const seen = pairs
      .flatMap(({ books: own, portal }) => [own, portal])
      .filter(Boolean);
    expect(new Set(seen).size).toBe(75);
    expect(seen).toHaveLength(75);
  });
});

describe("readDocs", () => {
  it("counts rows without a GSTIN and names a missing column", () => {
    const sheet = {
      name: "x",
      rows: [HEAD.split(","), ["", "Total", "", "", "5000", "", "450", "450"]],
    };
    const list = readDocs(
      [{ sheet, layout: findLayout(sheet, GST_FIELDS) }],
      "books",
    );
    expect(list.skipped).toBe(1);
    expect(list.missing).toMatch(/GSTIN/);
    const bare = { name: "x", rows: [["Invoice no", "Taxable value"]] };
    expect(
      readDocs([{ sheet: bare, layout: findLayout(bare, GST_FIELDS) }], "books")
        .missing,
    ).toBe("Choose the column for: Supplier's GSTIN");
  });
});

describe("readPortalJson", () => {
  it("reads invoices and notes, with totals or lines", () => {
    const sheets = readPortalJson(
      JSON.stringify({
        data: {
          docdata: {
            b2b: [
              {
                ctin: A,
                trdnm: "Acme",
                inv: [
                  {
                    inum: "7",
                    dt: "01-11-2026",
                    txval: 1000,
                    cgst: 90,
                    sgst: 90,
                    itcavl: "Y",
                  },
                  {
                    inum: "8",
                    dt: "02-11-2026",
                    itcavl: "N",
                    items: [
                      { txval: 100, igst: 18 },
                      { txval: 50, igst: 9 },
                    ],
                  },
                ],
              },
            ],
            cdnr: [
              {
                ctin: A,
                trdnm: "Acme",
                nt: [
                  {
                    ntnum: "C1",
                    typ: "C",
                    dt: "03-11-2026",
                    txval: 100,
                    igst: 18,
                  },
                ],
              },
            ],
          },
        },
      }),
    );
    const { docs: read } = readDocs(
      sheets.map((sheet) => ({ sheet, layout: findLayout(sheet, GST_FIELDS) })),
      "portal",
    );
    expect(
      read.map(({ number, tax, blocked }) => [number, tax, blocked]),
    ).toEqual([
      ["7", 18_000, false],
      ["8", 2_700, true],
      ["C1", -1_800, false],
    ]);
  });
});

describe("missingBySupplier", () => {
  it("puts the supplier with the most tax first", () => {
    const pairs = matchDocs(
      docs(
        "books",
        `${A},Acme,1,01/11/2026,100,18,0,0,,`,
        `${B},Bolt,1,01/11/2026,900,162,0,0,,`,
      ),
      [],
      100,
    );
    expect(missingBySupplier(pairs).map(({ name }) => name)).toEqual([
      "Bolt",
      "Acme",
    ]);
  });
});

describe("the sample", () => {
  it("shows every kind of result", () => {
    const list = (text: string, side: "books" | "portal") => {
      const sheet = { name: "x", rows: parseCsv(text).rows };
      return readDocs([{ sheet, layout: findLayout(sheet, GST_FIELDS) }], side)
        .docs;
    };
    const pairs = matchDocs(
      list(SAMPLE_BOOKS, "books"),
      list(SAMPLE_PORTAL, "portal"),
      100,
    );
    const count = (status: string) =>
      pairs.filter((pair) => pair.status === status).length;
    expect(
      ["matched", "amount", "check", "books-only", "portal-only"].map(count),
    ).toEqual([4, 2, 1, 1, 1]);
  });
});
