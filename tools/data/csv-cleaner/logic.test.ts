import { describe, expect, it } from "vitest";

import {
  applyAction,
  buildPattern,
  cleanTable,
  fixInvisible,
  phoneDigits,
  sentenceCase,
  straightenQuotes,
  titleCase,
  type CleanOptions,
} from "./logic";

const none: CleanOptions = {
  cellSteps: { invisible: false, quotes: false, trim: false, collapse: false },
  removeEmptyRows: false,
  removeEmptyColumns: false,
  columnActions: [],
  dateOrder: "dmy",
  replace: null,
};

const all: CleanOptions = {
  ...none,
  cellSteps: { invisible: true, quotes: true, trim: true, collapse: true },
  removeEmptyRows: true,
  removeEmptyColumns: true,
};

describe("cleanTable", () => {
  it("fixes spacing, invisible characters and quotes, and counts each change", () => {
    const result = cleanTable(
      {
        headers: [" name\u200B", "note"],
        rows: [["  Asha   Rao ", "\u201CVIP\u201D\u00A0client"]],
      },
      all,
    );
    expect(result.table).toEqual({
      headers: ["name", "note"],
      rows: [["Asha Rao", '"VIP" client']],
    });
    expect(result.changes).toEqual([
      { step: "Invisible characters removed", count: 2 },
      { step: "Curly quotes and dashes straightened", count: 1 },
      { step: "Spaces trimmed", count: 2 },
      { step: "Repeated spaces collapsed", count: 1 },
    ]);
  });

  it("removes empty rows and columns", () => {
    const result = cleanTable(
      {
        headers: ["a", "b", "c"],
        rows: [
          ["1", "", "x"],
          [" ", "", ""],
          ["2", "", "y"],
        ],
      },
      all,
    );
    expect(result.table).toEqual({
      headers: ["a", "c"],
      rows: [
        ["1", "x"],
        ["2", "y"],
      ],
    });
    expect(result.changes).toContainEqual({
      step: "Empty rows removed",
      count: 1,
    });
    expect(result.changes).toContainEqual({
      step: "Empty columns removed",
      count: 1,
    });
  });

  it("converts columns and reports values it couldn't convert", () => {
    const result = cleanTable(
      {
        headers: ["amount", "date", "phone", "name"],
        rows: [
          ["₹1,23,456.50", "31/01/2026", "+91 98450-12345", "ASHA RAO"],
          ["n/a", "soon", "call me", "ravi kumar"],
          ["", "", "", ""],
        ],
      },
      { ...none, columnActions: ["number", "date", "phone", "title"] },
    );
    expect(result.table.rows[0]).toEqual([
      "123456.5",
      "2026-01-31",
      "+919845012345",
      "Asha Rao",
    ]);
    expect(result.table.rows[1]).toEqual([
      "n/a",
      "soon",
      "call me",
      "Ravi Kumar",
    ]);
    expect(result.unconverted).toEqual([
      { column: 0, count: 1, examples: ["n/a"] },
      { column: 1, count: 1, examples: ["soon"] },
      { column: 2, count: 1, examples: ["call me"] },
    ]);
  });

  it("finds and replaces text, literally or with a regular expression, in one column or all", () => {
    const table = { headers: ["a", "b"], rows: [["N/A", "n/a $5"]] };
    const literal = cleanTable(table, {
      ...none,
      replace: {
        find: "n/a",
        replace: "$&",
        regex: false,
        matchCase: false,
        column: -1,
      },
    });
    expect(literal.table.rows[0]).toEqual(["$&", "$& $5"]);
    const regex = cleanTable(table, {
      ...none,
      replace: {
        find: "\\$(\\d)",
        replace: "₹$1",
        regex: true,
        matchCase: true,
        column: 1,
      },
    });
    expect(regex.table.rows[0]).toEqual(["N/A", "n/a ₹5"]);
    const broken = cleanTable(table, {
      ...none,
      replace: {
        find: "(",
        replace: "",
        regex: true,
        matchCase: true,
        column: -1,
      },
    });
    expect(broken.replaceError).toBeTruthy();
    expect(broken.table.rows[0]).toEqual(["N/A", "n/a $5"]);
  });

  it("leaves data alone when nothing is switched on", () => {
    const table = { headers: [" a "], rows: [["  x  "]] };
    expect(cleanTable(table, none)).toEqual({
      table,
      changes: [],
      unconverted: [],
      replaceError: undefined,
    });
  });
});

describe("helpers", () => {
  it("keeps long numbers, time zones and joined letters", () => {
    expect(applyAction("₹1,23,45,678.50", "number", "dmy")).toBe("12345678.5");
    expect(applyAction("12345678901234567890", "number", "dmy")).toBe(
      "12345678901234567890",
    );
    expect(applyAction("2026-01-31T22:30:00Z", "date", "dmy")).toBe(
      "2026-01-31 22:30:00Z",
    );
    expect(applyAction("2026-01-31", "date", "dmy")).toBe("2026-01-31");
    for (const text of [
      "र्\u200Dय",
      "क्\u200Cष",
      "می\u200Cروم",
      "👨\u200D👩\u200D👧",
      "❤️\u200D🔥",
    ])
      expect(fixInvisible(text)).toBe(text);
    expect(fixInvisible("Delhi\u200D\u200C")).toBe("Delhi");
  });

  it("doesn't join two phone numbers", () => {
    expect(phoneDigits("98450 12345 / 91234 56789")).toBeNull();
    expect(phoneDigits("(+91) 98450 12345")).toBe("+919845012345");
    expect(phoneDigits("0664/1234567")).toBe("06641234567");
  });

  it("changes case", () => {
    expect(titleCase("MARY-JANE o'neil (DELHI)")).toBe(
      "Mary-Jane O'neil (Delhi)",
    );
    expect(sentenceCase("HELLO THERE. HOW ARE YOU?")).toBe(
      "Hello there. How are you?",
    );
  });

  it("cleans phone numbers", () => {
    expect(phoneDigits("(080) 2222-3333")).toBe("08022223333");
    expect(phoneDigits("ext. 12")).toBeNull();
  });

  it("removes odd characters", () => {
    expect(fixInvisible("a\u200Bb\u00A0c\u0007")).toBe("ab c");
    expect(straightenQuotes("\u2018a\u2019 \u2013 \u201Cb\u201D")).toBe(
      "'a' - \"b\"",
    );
  });

  it("reports an invalid pattern", () => {
    expect(
      typeof buildPattern({
        find: "[",
        replace: "",
        regex: true,
        matchCase: false,
        column: -1,
      }),
    ).toBe("string");
  });
});
