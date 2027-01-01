import { describe, expect, it } from "vitest";

import { csvToJson, setPath, type CsvToJsonOptions } from "./logic";

const options: CsvToJsonOptions = {
  delimiter: "auto",
  hasHeader: true,
  shape: "objects",
  nested: false,
  indent: "none",
  numbers: true,
  booleans: true,
  nulls: false,
};

/** Converts and parses the output back, for easy comparison. */
const convert = (text: string, overrides: Partial<CsvToJsonOptions> = {}) =>
  JSON.parse(csvToJson(text, { ...options, ...overrides })?.output ?? "null");

describe("csvToJson", () => {
  it("keeps headers that are names of JavaScript's own", () => {
    const output = csvToJson(
      "__proto__.polluted,__proto__,constructor\nyes,1,2",
      {
        ...options,
        nested: true,
      },
    )?.output;
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(output).toBe(
      '[{"__proto__.polluted":"yes","__proto__":1,"constructor":2}]',
    );
  });

  it("keeps a dotted header flat beside a plain one, in either order", () => {
    expect(convert("customer.name,customer\ny,x", { nested: true })).toEqual([
      { "customer.name": "y", customer: "x" },
    ]);
  });

  it("returns null for empty input", () => {
    expect(csvToJson("  \n", options)).toBeNull();
  });

  it("makes one object per row with typed values", () => {
    expect(convert("id,name,active\n1,Asha,true\n2,Ben,false")).toEqual([
      { id: 1, name: "Asha", active: true },
      { id: 2, name: "Ben", active: false },
    ]);
  });

  it("keeps codes with leading zeros as text", () => {
    expect(convert("pin,phone\n011234,09876543210")).toEqual([
      { pin: "011234", phone: "09876543210" },
    ]);
  });

  it("can keep every value as text and turn empty cells into null", () => {
    expect(convert("a,b\n1,", { numbers: false, nulls: true })).toEqual([
      { a: "1", b: null },
    ]);
  });

  it("builds nested objects from dotted headers", () => {
    expect(
      convert("id,address.city,address.pin\n1,Pune,411001", { nested: true }),
    ).toEqual([{ id: 1, address: { city: "Pune", pin: 411001 } }]);
  });

  it("outputs arrays, with or without the header row", () => {
    expect(convert("a,b\n1,2", { shape: "arrays" })).toEqual([
      ["a", "b"],
      [1, 2],
    ]);
    expect(convert("1,2", { shape: "arrays", hasHeader: false })).toEqual([
      [1, 2],
    ]);
  });

  it("names columns when there is no header row", () => {
    expect(convert("x,y", { hasHeader: false })).toEqual([
      { "Column 1": "x", "Column 2": "y" },
    ]);
  });

  it("reports rows with the wrong number of cells", () => {
    const result = csvToJson("a,b\n1\n2,3", options);
    expect(result?.issues).toEqual([
      { line: 2, message: expect.stringContaining("Has 1 cells") },
    ]);
  });

  it("detects semicolon files and indents when asked", () => {
    const result = csvToJson("a;b\n1;2", { ...options, indent: "2" });
    expect(result?.delimiter).toBe(";");
    expect(result?.output).toBe('[\n  {\n    "a": 1,\n    "b": 2\n  }\n]');
  });
});

describe("setPath", () => {
  it("falls back to a flat key when a path clashes", () => {
    const target: Record<string, unknown> = { a: 1 };
    setPath(target, "a.b", 2);
    expect(target).toEqual({ a: 1, "a.b": 2 });
  });

  it("treats empty segments as a flat key", () => {
    const target: Record<string, unknown> = {};
    setPath(target, "a..b", 1);
    expect(target).toEqual({ "a..b": 1 });
  });
});
