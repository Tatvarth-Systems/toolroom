import { describe, expect, it } from "vitest";

import { jsonToYaml, yamlToJson } from "./logic";

describe("yamlToJson", () => {
  it("says what JSON can't hold", () => {
    const result = yamlToJson(
      "a: .inf\nb: !Ref Bucket\nc: !!binary aGk=\nd: !!set {x, y}",
      "none",
    );
    expect(result).toMatchObject({
      ok: true,
      output: '{"a":null,"b":"Bucket","c":"aGk=","d":["x","y"]}',
    });
    expect(result.ok && result.notes).toHaveLength(3);
    expect(yamlToJson("# only a comment", "2")).toMatchObject({
      output: "null",
    });
  });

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
      notes: [],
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
      notes: [],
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
  it("quotes words that YAML 1.1 programs read differently", () => {
    const words = ["NO", "yes", "on", "2026-01-01", "12:30:45", "1_000"];
    const result = jsonToYaml(JSON.stringify(words), 2);
    expect(result.ok && result.output).toBe(
      words.map((word) => `- "${word}"\n`).join(""),
    );
  });

  it("keeps every digit and text that starts with spaces", () => {
    const json = '{"id":12345678901234567890,"p":1.10,"k":"  a\\nb"}';
    for (const indent of [2, 4] as const) {
      const yaml = jsonToYaml(json, indent);
      expect(yaml.ok && yaml.output).toContain(
        "id: 12345678901234567890\np: 1.10\n",
      );
      const back = yaml.ok && yamlToJson(yaml.output, "none");
      expect(back && back.ok && back.output).toBe(json.replace("1.10", "1.1"));
    }
  });

  it("writes block YAML, quoting strings that would change meaning", () => {
    const result = jsonToYaml('{"a":[1,{"b":"x: y"}],"c":null,"d":"123"}', 2);
    expect(result).toEqual({
      ok: true,
      output: 'a:\n  - 1\n  - b: "x: y"\nc: null\nd: "123"\n',
      documents: 1,
      notes: [],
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
