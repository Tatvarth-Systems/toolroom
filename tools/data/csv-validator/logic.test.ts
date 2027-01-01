import { describe, expect, it } from "vitest";

import { reportRows, validateCsv, type ValidateOptions } from "./logic";

const options: ValidateOptions = { delimiter: "auto", hasHeader: true };

/** Returns the rule names found, in report order. */
const rules = (text: string, overrides: Partial<ValidateOptions> = {}) =>
  validateCsv(text, { ...options, ...overrides })?.findings.map(
    (finding) => finding.rule,
  );

describe("validateCsv", () => {
  it("passes a clean file", () => {
    expect(validateCsv("id,name\n1,Asha\n2,Ravi\n", options)).toEqual({
      delimiter: ",",
      rows: 2,
      columns: 2,
      findings: [],
    });
  });

  it("reports rows with the wrong number of fields, with line numbers", () => {
    const report = validateCsv(
      "id,name\n1,Asha\n2\n3,Ravi,extra\n4\n",
      options,
    );
    expect(report?.findings).toEqual([
      {
        severity: "error",
        rule: "Wrong number of fields",
        message: "Rows with 1 field instead of 2",
        lines: [3, 5],
        count: 2,
      },
      {
        severity: "error",
        rule: "Wrong number of fields",
        message: "Rows with 3 fields instead of 2",
        lines: [4],
        count: 1,
      },
    ]);
  });

  it("reports broken quoting", () => {
    expect(rules('id,note\n1,"unclosed\n2,ok')).toContain("Broken quoting");
  });

  it("checks the header row", () => {
    expect(rules("id, name ,id,\n1,a,b,c")).toEqual([
      "Duplicate header",
      "Missing header",
      "Spaces in header",
    ]);
    expect(rules("2024,2025\n1,2")).toEqual(["Header looks like data"]);
  });

  it("finds blank lines, spaces, invisible characters, formulas and encoding damage", () => {
    const text = [
      "name,note",
      "Asha ,=HYPERLINK(1)",
      "",
      "Ravi\u200B,cafÃ©",
      "Neha,bad \uFFFD",
    ].join("\n");
    expect(rules(text)).toEqual([
      "Unreadable characters",
      "Extra spaces",
      "Formula-like value",
      "Blank line",
      "Invisible characters",
      "Garbled characters",
    ]);
  });

  it("flags text in a mostly numeric column, but not negative numbers", () => {
    const text = ["amount", "100", "-5", '"₹1,250"', '"2,000"', "n/a"].join(
      "\n",
    );
    const report = validateCsv(text, options);
    expect(report?.findings).toEqual([
      {
        severity: "warning",
        rule: "Text in a number column",
        message: "Mostly numbers, but some values aren't",
        lines: [6],
        count: 1,
        column: "amount",
      },
    ]);
  });

  it("notes duplicate rows and empty columns", () => {
    expect(rules("a,b\n1,\n1,\n2,")).toEqual(["Empty column", "Duplicate row"]);
  });

  it("works without a header row", () => {
    expect(
      validateCsv("1,2\n3", { ...options, hasHeader: false })?.findings[0],
    ).toMatchObject({
      rule: "Wrong number of fields",
      lines: [2],
    });
  });

  it("finds garbled Hindi, capitals and emoji, in the header row too", () => {
    for (const text of ["à¤¨à¤¾à¤®", "JOSÃ‰", "ðŸ˜€", "JosÃ©"])
      expect(rules(`a,b\n${text},1`)).toContain("Garbled characters");
    expect(rules("na\uFFFDme,JosÃ©,=X\n1,2,3")).toEqual(
      expect.arrayContaining([
        "Unreadable characters",
        "Garbled characters",
        "Formula-like value",
      ]),
    );
    expect(rules("a,b\n“CAFÉ”,„MENÜ“")).toEqual([]);
  });

  it("reports a quote inside an unquoted value", () => {
    expect(rules('id,item\n1,5" pipe')).toEqual(["Quote in an unquoted value"]);
  });

  it("returns null for empty input", () => {
    expect(validateCsv("  ", options)).toBeNull();
  });
});

describe("reportRows", () => {
  it("writes the findings as a table", () => {
    const report = validateCsv("id,name\n1", options);
    expect(report && reportRows(report)).toEqual([
      ["Severity", "Check", "Column", "Count", "First lines", "Details"],
      [
        "error",
        "Wrong number of fields",
        "",
        "1",
        "2",
        "Rows with 1 field instead of 2",
      ],
      ["info", "Empty column", "name", "1", "1", "Has no values in any row"],
    ]);
  });
});
