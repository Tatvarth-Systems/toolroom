import { describe, expect, it } from "vitest";

import { readPayload, secretWarning, withLifetime } from "./logic";

describe("readPayload", () => {
  it("accepts objects only", () => {
    expect(readPayload('{ "sub": 12345678901234567890 }')).toEqual({
      ok: true,
      value: '{"sub":12345678901234567890}',
    });
    expect(readPayload("[1]").ok).toBe(false);
    expect(readPayload("null").ok).toBe(false);
    expect(readPayload('{"a":1,}')).toMatchObject({
      error: expect.stringContaining("line 1"),
    });
  });
});

it("sets issue and expiry times, also for expired tokens", () => {
  expect(JSON.parse(withLifetime('{"sub":"1","exp":5}', 1000, 900))).toEqual({
    sub: "1",
    iat: 1000,
    exp: 1900,
  });
  const expired = withLifetime("{}", 10_000, -3600);
  expect(JSON.parse(expired)).toEqual({ iat: 2800, exp: 6400 });
});

it("warns about short secrets", () => {
  expect(secretWarning("HS256", 31)).toContain("at least 32 bytes");
  expect(secretWarning("HS256", 32)).toBeUndefined();
  expect(secretWarning("HS512", 32)).toContain("64");
  expect(secretWarning("RS256", 1)).toBeUndefined();
});
