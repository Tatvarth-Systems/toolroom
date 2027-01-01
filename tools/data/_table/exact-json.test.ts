import { describe, expect, it } from "vitest";

import { parseExactJson, repeatedNote, writeExact } from "./exact-json";

describe("parseExactJson", () => {
  it("gives every number back as it was written", () => {
    const text =
      '{"id":12345678901234567890,"price":2450.00,"big":1e400,"n":[1,-0.5,1E5],"s":"1.0 \\" \\u20b9"}';
    const result = parseExactJson(text);
    expect(result.ok && writeExact(result.value)).toBe(
      text.replace("\\u20b9", "₹"),
    );
  });

  it("keeps plain values plain", () => {
    expect(
      parseExactJson(' [1, 2.5, true, null, "x", {"__proto__": 1}] '),
    ).toEqual({
      ok: true,
      value: [1, 2.5, true, null, "x", JSON.parse('{"__proto__": 1}')],
      repeated: [],
    });
  });

  it("lists repeated keys and keeps the last", () => {
    const result = parseExactJson('{"a":1,"b":{"c":1,"c":2},"a":3}');
    expect(result).toEqual({
      ok: true,
      value: { a: 3, b: { c: 2 } },
      repeated: ["c", "a"],
    });
    expect(repeatedNote(["c", "a"])[0]).toContain("“c”, “a”");
  });

  it("reports invalid JSON", () =>
    expect(parseExactJson("{a:1}").ok).toBe(false));
});
