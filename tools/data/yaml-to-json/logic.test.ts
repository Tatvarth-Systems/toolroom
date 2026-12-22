import { describe, expect, it } from "vitest";

import { jsonToYaml, yamlToJson } from "./logic";

describe("yamlToJson", () => {
  it("converts a mapping with lists and scalars", () => {
    const result = yamlToJson(
      "name: ToolRoom\nfree: true\ntags:\n  - data\n  - csv\nversion: 1.2\n",
      "none",
    );
    expect(result).toEqual({
      ok: true,
      output:
        '{"name":"ToolRoom","free":true,"tags":["data","csv"],"version":1.2}',
      documents: 1,
    });
  });

  it("resolves anchors and aliases", () => {
    const result = yamlToJson("base: &b { a: 1 }\ncopy: *b\n", "none");
    expect(result.ok && JSON.parse(result.output)).toEqual({
      base: { a: 1 },
      copy: { a: 1 },
    });
  });

  it("turns several documents into an array", () => {
    const result = yamlToJson("a: 1\n---\nb: 2\n", "none");
    expect(result).toEqual({
      ok: true,
      output: '[{"a":1},{"b":2}]',
      documents: 2,
    });
  });

  it("keeps quoted numbers and dates as strings", () => {
    const result = yamlToJson('pin: "011234"\nwhen: 2026-01-01\n', "none");
    expect(result.ok && JSON.parse(result.output)).toEqual({
      pin: "011234",
      when: "2026-01-01",
    });
  });

  it("reports errors with a line and column", () => {
    const result = yamlToJson("a: 1\nb: [1, 2\n", "2");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.line).toBe(3);
      expect(result.error.message).not.toMatch(/\n|\^/);
    }
  });

  it("asks for input when empty", () => {
    expect(yamlToJson("  ", "2").ok).toBe(false);
  });
});

describe("jsonToYaml", () => {
  it("writes block YAML, quoting strings that would change meaning", () => {
    const result = jsonToYaml('{"a":[1,{"b":"x: y"}],"c":null,"d":"123"}', 2);
    expect(result).toEqual({
      ok: true,
      output: 'a:\n  - 1\n  - b: "x: y"\nc: null\nd: "123"\n',
      documents: 1,
    });
  });

  it("uses four-space indentation when asked", () => {
    const result = jsonToYaml('{"a":{"b":1}}', 4);
    expect(result.ok && result.output).toBe("a:\n    b: 1\n");
  });

  it("reports invalid JSON", () => {
    expect(jsonToYaml("{a:1}", 2).ok).toBe(false);
  });
});

describe("merge keys", () => {
  it("applies << merge keys from YAML 1.1 configs", () => {
    const result = yamlToJson("d: &d { a: 1 }\nx:\n  <<: *d\n  b: 2\n", "none");
    expect(result.ok && JSON.parse(result.output).x).toEqual({ a: 1, b: 2 });
  });
});
