import { describe, expect, it } from "vitest";

import { jsonlToJson, jsonToJsonl } from "./logic";

describe("jsonlToJson", () => {
  it("collects one value per line, skipping blank lines", () => {
    expect(jsonlToJson('{"a":1}\n\n{"a":2}\r\n[3]\n', "none")).toEqual({
      output: '[{"a":1},{"a":2},[3]]',
      records: 3,
      issues: [],
    });
  });

  it("lists bad lines with their numbers and keeps the good ones", () => {
    const result = jsonlToJson('{"a":1}\n{"a":}\n{"a":3}', "none");
    expect(result?.records).toBe(2);
    expect(result?.issues).toHaveLength(1);
    expect(result?.issues[0].line).toBe(2);
  });

  it("returns null for empty input", () => {
    expect(jsonlToJson(" \n ", "2")).toBeNull();
  });
});

describe("jsonToJsonl", () => {
  it("writes each array item on its own line", () => {
    expect(jsonToJsonl('[{"a": 1}, {"b": [1, 2]}]')).toEqual({
      ok: true,
      output: '{"a":1}\n{"b":[1,2]}\n',
      records: 2,
    });
  });

  it("writes a single object as one line", () => {
    expect(jsonToJsonl('{"a": 1}')).toEqual({
      ok: true,
      output: '{"a":1}\n',
      records: 1,
    });
  });

  it("handles an empty array and invalid JSON", () => {
    expect(jsonToJsonl("[]")).toEqual({ ok: true, output: "", records: 0 });
    expect(jsonToJsonl("[1,").ok).toBe(false);
  });

  it("keeps line breaks inside strings escaped", () => {
    const result = jsonToJsonl('[{"note": "two\\nlines"}]');
    expect(result.ok && result.output).toBe('{"note":"two\\nlines"}\n');
  });
});
