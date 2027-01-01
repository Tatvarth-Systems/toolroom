import { describe, expect, it } from "vitest";

import { detectDelimiter, looksLikeFormula, parseCsv, writeCsv } from "./csv";

describe("parseCsv", () => {
  it("reads simple rows", () => {
    expect(parseCsv("a,b\n1,2").rows).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  it("handles quoted cells with separators, quotes and line breaks", () => {
    const { rows, issues } = parseCsv(
      'name,note\n"Rao, A","said ""hi""\nthen left"',
    );
    expect(rows).toEqual([
      ["name", "note"],
      ["Rao, A", 'said "hi"\nthen left'],
    ]);
    expect(issues).toEqual([]);
  });

  it("accepts CRLF, CR and LF line endings and a trailing newline", () => {
    expect(parseCsv("a\r\nb\rc\nd\n").rows).toEqual([
      ["a"],
      ["b"],
      ["c"],
      ["d"],
    ]);
  });

  it("strips a byte order mark", () => {
    expect(parseCsv("\uFEFFid,name\n1,x").rows[0]).toEqual(["id", "name"]);
  });

  it("skips blank lines by default but keeps them when asked", () => {
    expect(parseCsv("a\n\nb").rows).toEqual([["a"], ["b"]]);
    expect(parseCsv("a\n\nb", { skipEmptyLines: false }).rows).toEqual([
      ["a"],
      [""],
      ["b"],
    ]);
  });

  it("keeps empty cells and a row of empty quoted cells", () => {
    expect(parseCsv('a,,c\n"",""').rows).toEqual([
      ["a", "", "c"],
      ["", ""],
    ]);
  });

  it("records the line each row starts on, counting line breaks inside quotes", () => {
    expect(parseCsv('h\n"x\ny"\nz').lines).toEqual([1, 2, 4]);
  });

  it("reports an unclosed quote", () => {
    const { issues } = parseCsv('a,b\n1,"oops\n2,3');
    expect(issues).toHaveLength(1);
    expect(issues[0].line).toBe(2);
  });

  it("reports text after a closing quote but keeps it", () => {
    const { rows, issues } = parseCsv('"ab"c,d');
    expect(rows).toEqual([["abc", "d"]]);
    expect(issues[0].message).toMatch(/after a closing quote/);
  });

  it("keeps Unicode text intact", () => {
    expect(parseCsv("नाम,₹\nरमेश,1,200").rows[1]).toEqual(["रमेश", "1", "200"]);
  });

  it("stops at maxRows", () => {
    expect(parseCsv("1\n2\n3", { maxRows: 2 }).rows).toEqual([["1"], ["2"]]);
  });
});

describe("detectDelimiter", () => {
  it("finds comma, semicolon, tab and pipe", () => {
    expect(detectDelimiter("a,b,c\n1,2,3")).toBe(",");
    expect(detectDelimiter("a;b;c\n1,5;2,5;3")).toBe(";");
    expect(detectDelimiter("a\tb\n1\t2")).toBe("\t");
    expect(detectDelimiter("a|b|c\n1|2|3")).toBe("|");
  });

  it("isn't fooled by many decimal commas", () => {
    const rows = Array.from({ length: 30 }, () => "1,5;2,5;3,5").join("\n");
    expect(detectDelimiter(`a;b;c\n${rows}`)).toBe(";");
  });

  it("ignores separators inside quotes", () => {
    expect(detectDelimiter('"a;b";"c;d"\n"1,2";"3,4"')).toBe(";");
  });

  it("falls back to comma for a single column", () => {
    expect(detectDelimiter("one\ntwo")).toBe(",");
  });
});

describe("writeCsv", () => {
  it("quotes only cells that need it", () => {
    expect(writeCsv([["a", "b,c", 'say "hi"', "line\nbreak", " pad"]])).toBe(
      'a,"b,c","say ""hi""","line\nbreak"," pad"',
    );
  });

  it("can quote every cell, use another separator, line ending and a BOM", () => {
    expect(
      writeCsv(
        [
          ["a", "b"],
          ["1", "2"],
        ],
        { delimiter: ";", quote: "all", lineEnding: "\n", bom: true },
      ),
    ).toBe('\uFEFF"a";"b"\n"1";"2"');
  });

  it("guards formulas but leaves numbers alone", () => {
    expect(
      writeCsv([["=SUM(A1)", "-5", "+91 98", "@x", "-1.5e3"]], {
        guardFormulas: true,
      }),
    ).toBe("'=SUM(A1),-5,'+91 98,'@x,-1.5e3");
  });

  it("round-trips through parseCsv", () => {
    const rows = [
      ["id", "text"],
      ["1", 'a "quoted", multi\r\nline value'],
    ];
    expect(parseCsv(writeCsv(rows)).rows).toEqual(rows);
  });
});

describe("looksLikeFormula", () => {
  it("spots formula starts", () => {
    expect(looksLikeFormula("=1+1")).toBe(true);
    expect(looksLikeFormula("＝1+1")).toBe(true);
    expect(looksLikeFormula("\n=1+1")).toBe(true);
    expect(looksLikeFormula("-10")).toBe(false);
    expect(looksLikeFormula("hello")).toBe(false);
  });
});
