import { describe, expect, it } from "vitest";

import { readJsonText, sortJsonText, writeJsonText } from "./json-text";

const SOURCES = [
  '{"a":[1,2,{"b":null}],"c":"x \\"y\\" \\\\","d":{},"e":[]}',
  "[]",
  '"text"',
  "-1.5e-7",
  ' [ true , false , "₹" ] ',
];

describe("JSON as text", () => {
  it.each(SOURCES)("writes %s as JSON.stringify does", (source) => {
    const node = readJsonText(source);
    const value: unknown = JSON.parse(source);
    expect(writeJsonText(node, "")).toBe(JSON.stringify(value));
    expect(writeJsonText(node, "  ")).toBe(JSON.stringify(value, null, 2));
  });

  it("keeps numbers, repeated keys and their order", () => {
    const source = '{"b":12345678901234567890,"10":1.10,"2":1e400,"b":2}';
    const node = readJsonText(source);
    expect(writeJsonText(node, "")).toBe(source);
    expect(writeJsonText(sortJsonText(node), "")).toBe(
      '{"10":1.10,"2":1e400,"b":12345678901234567890,"b":2}',
    );
  });
});
