import { describe, expect, it } from "vitest";

import {
  byteSize,
  findJsonError,
  formatBytes,
  formatJson,
  lineColumnToOffset,
  locateParseError,
  minifyJson,
  parseJson,
  positionToLineColumn,
  sortKeysDeep,
} from "./logic";

describe("formatJson", () => {
  it("pretty-prints with 2 spaces", () => {
    const result = formatJson('{"a":1,"b":[1,2]}', {
      indent: "2",
      sortKeys: false,
    });
    expect(result).toMatchObject({
      ok: true,
      output: '{\n  "a": 1,\n  "b": [\n    1,\n    2\n  ]\n}',
    });
  });

  it("supports 4 spaces and tabs", () => {
    expect(
      formatJson('{"a":1}', { indent: "4", sortKeys: false }),
    ).toMatchObject({ output: '{\n    "a": 1\n}' });
    expect(
      formatJson('{"a":1}', { indent: "tab", sortKeys: false }),
    ).toMatchObject({ output: '{\n\t"a": 1\n}' });
  });

  it("keeps every digit of a number and repeated keys", () => {
    const source =
      '{"id":12345678901234567890,"price":1.10,"id":1e400,"2":1.0}';
    expect(minifyJson(source, { sortKeys: false })).toMatchObject({
      output: source,
    });
  });

  it("sorts keys at every depth when asked", () => {
    const result = formatJson('{"b":{"d":1,"c":2},"a":0}', {
      indent: "2",
      sortKeys: true,
    });
    expect(result.ok && Object.keys(result.value as object)).toEqual([
      "a",
      "b",
    ]);
    expect(result.ok && result.output.indexOf('"c"')).toBeLessThan(
      result.ok ? result.output.indexOf('"d"') : 0,
    );
  });

  it("keeps unicode characters readable", () => {
    expect(
      formatJson('{"city":"मुंबई"}', { indent: "2", sortKeys: false }),
    ).toMatchObject({ output: '{\n  "city": "मुंबई"\n}' });
  });
});

describe("minifyJson", () => {
  it("strips whitespace", () => {
    expect(
      minifyJson('{\n  "a": [1, 2]\n}', { sortKeys: false }),
    ).toMatchObject({ ok: true, output: '{"a":[1,2]}' });
  });
});

describe("parseJson", () => {
  it("asks for input when empty", () => {
    expect(parseJson("  ")).toEqual({
      ok: false,
      error: { message: "Enter some JSON to get started." },
    });
  });

  it("reports the line and column of a syntax error", () => {
    expect(parseJson('{\n  "a": 1,\n  "b": }')).toEqual({
      ok: false,
      error: { message: 'Expected a value, found "}"', line: 3, column: 8 },
    });
  });

  it("parses top-level primitives", () => {
    expect(parseJson("42")).toEqual({ ok: true, value: 42 });
  });
});

describe("locateParseError", () => {
  it("reads Firefox-style line/column messages", () => {
    expect(
      locateParseError(
        "",
        "JSON.parse: expected ',' at line 4 column 9 of the JSON data",
      ),
    ).toEqual({ line: 4, column: 9 });
  });

  it("converts Chrome-style positions", () => {
    expect(
      locateParseError('{\n"a" 1}', "Unexpected number in JSON at position 6"),
    ).toEqual({ line: 2, column: 5 });
  });

  it("returns nothing when there is no position", () => {
    expect(locateParseError("{", "JSON Parse error: Expected '}'")).toEqual({});
  });
});

describe("positionToLineColumn", () => {
  it("is 1-based", () => {
    expect(positionToLineColumn("ab\ncd", 0)).toEqual({ line: 1, column: 1 });
    expect(positionToLineColumn("ab\ncd", 4)).toEqual({ line: 2, column: 2 });
  });
});

describe("lineColumnToOffset", () => {
  it("inverts positionToLineColumn", () => {
    const text = "ab\ncd\nef";
    for (let offset = 0; offset <= text.length; offset++) {
      const { line, column } = positionToLineColumn(text, offset);
      expect(lineColumnToOffset(text, line, column)).toBe(offset);
    }
  });
});

describe("sortKeysDeep", () => {
  it("sorts objects inside arrays but keeps array order", () => {
    expect(JSON.stringify(sortKeysDeep([{ b: 1, a: 2 }, 3]))).toBe(
      '[{"a":2,"b":1},3]',
    );
  });
});

describe("byte helpers", () => {
  it("counts UTF-8 bytes", () => {
    expect(byteSize("a")).toBe(1);
    expect(byteSize("é")).toBe(2);
  });

  it.each([
    [500, "500 B"],
    [2048, "2.0 KB"],
    [3 * 1024 * 1024, "3.00 MB"],
  ])("formats %i bytes as %s", (bytes, expected) => {
    expect(formatBytes(bytes)).toBe(expected);
  });
});

describe("findJsonError", () => {
  it("returns undefined for valid JSON", () => {
    expect(
      findJsonError('{"a":[1,-2.5e3,true,null,"x\\n\\u00e9"],"b":{}}'),
    ).toBeUndefined();
  });

  it.each([
    ['{"a":1,}', "Trailing commas aren't allowed in JSON", 7],
    ["[1,2,]", "Trailing commas aren't allowed in JSON", 5],
    ["{'a':1}", "Property names must use double quotes, not single quotes", 1],
    ["{\"a\":'b'}", "Strings must use double quotes, not single quotes", 5],
    ['{"a" 1}', 'Expected ":" after property name, found "1"', 5],
    ['{"a":1 "b":2}', 'Expected "," or "}" after property value, found """', 7],
    ["{a:1}", 'Expected a property name in double quotes, found "a"', 1],
    ['{"a":"b}', "Unterminated string: missing closing double quote", 8],
    ['{"a":1} // note', "Comments aren't allowed in JSON", 8],
    ['{"a":1}x', 'Unexpected "x" after the end of the JSON value', 7],
    ['{"a":01}', 'Expected "," or "}" after property value, found "1"', 6],
    [
      '"line\nbreak"',
      "Line breaks and tabs inside strings must be escaped (use \\n or \\t)",
      5,
    ],
    ["", "Expected a value, found the end of the input", 0],
  ])("finds the error in %j", (text, message, offset) => {
    expect(findJsonError(text)).toEqual({ message, offset });
  });
});

describe("findJsonError agrees with JSON.parse", () => {
  const cases = [
    "0",
    "-0",
    "1.",
    ".5",
    "1e",
    "1E+2",
    "-",
    "01",
    "tru",
    "nul",
    "[",
    "]",
    "{}",
    "[]",
    "[[]]",
    '"\\x"',
    '"\\u12"',
    '"\\u00e9"',
    "﻿{}",
    " 1 ",
    '{"a":{"b":[{"c":null}]}}',
    "[1 2]",
    '{"a":1,"a":2}',
    " 1",
  ];

  it.each(cases)("%j", (text) => {
    let valid = true;
    try {
      JSON.parse(text);
    } catch {
      valid = false;
    }
    expect(findJsonError(text) === undefined).toBe(valid);
  });
});
