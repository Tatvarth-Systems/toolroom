import { describe, expect, it } from "vitest";

import { convertDelimiter, type DelimiterOptions } from "./logic";

const options: DelimiterOptions = {
  from: "auto",
  to: ";",
  quote: "minimal",
  lineEnding: "\r\n",
  bom: false,
};

describe("convertDelimiter", () => {
  it("returns null for empty input", () => {
    expect(convertDelimiter("", options)).toBeNull();
  });

  it("turns a comma file into a semicolon file, quoting cells that now need it", () => {
    const result = convertDelimiter('name,amount\n"Rao, A",1;5', options);
    expect(result?.from).toBe(",");
    expect(result?.output).toBe('name;amount\r\nRao, A;"1;5"');
  });

  it("turns TSV into CSV with LF line endings and a BOM", () => {
    expect(
      convertDelimiter("a\tb\n1\t2", {
        ...options,
        to: ",",
        lineEnding: "\n",
        bom: true,
      })?.output,
    ).toBe("\uFEFFa,b\n1,2");
  });

  it("can quote every cell", () => {
    expect(
      convertDelimiter("a,b", { ...options, to: "|", quote: "all" })?.output,
    ).toBe('"a"|"b"');
  });

  it("keeps line breaks inside cells", () => {
    expect(convertDelimiter('a,"x\ny"', { ...options, to: "\t" })?.output).toBe(
      'a\t"x\ny"',
    );
  });

  it("uses a separator the visitor chose instead of detecting one", () => {
    expect(
      convertDelimiter("a;b,c", { ...options, from: ";", to: "," })?.output,
    ).toBe('a,"b,c"');
  });
});
