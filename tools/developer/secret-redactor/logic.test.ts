import { describe, expect, it } from "vitest";

import { KINDS, redact, type Kind } from "./logic";

const ALL = new Set<Kind>(KINDS.map(({ id }) => id));
/** Redacts with every kind switched on. */
const clean = (text: string, words: string[] = []) =>
  redact(text, ALL, words).text;
/** Joins pieces, so that scanners don't take the samples for real keys. */
const join = (...parts: string[]) => parts.join("");

describe("redact", () => {
  it("gives the same value the same placeholder", () => {
    expect(clean("a@x.example b@x.example A@x.example")).toBe(
      "[EMAIL_1] [EMAIL_2] [EMAIL_1]",
    );
    expect(clean("user=a.b+c@x.example <d@x.example>")).toBe(
      "user=[EMAIL_1] <[EMAIL_2]>",
    );
    expect(redact("a@x.example a@x.example", ALL, []).counts).toEqual([
      { label: "EMAIL", count: 2 },
    ]);
  });

  it("finds secrets by name", () => {
    expect(clean("password=hunter2 user=asha")).toBe(
      "password=[SECRET_1] user=asha",
    );
    expect(clean('{"api_key": "abc def", "id": 5}')).toBe(
      '{"api_key": "[SECRET_1]", "id": 5}',
    );
    expect(clean("DB_PASSWORD: 'x y'\nclientSecret => no")).toContain(
      "DB_PASSWORD: '[SECRET_1]'",
    );
    expect(clean("app --token abc --verbose yes")).toBe(
      "app --token [SECRET_1] --verbose yes",
    );
    expect(
      clean(`curl -H "Authorization: Basic abc=" -H 'Cookie: a=1; b=2' x`),
    ).toBe(
      `curl -H "Authorization: Basic [SECRET_1]" -H 'Cookie: [SECRET_2]' x`,
    );
    expect(clean('"Authorization": "Bearer abc"')).toBe(
      '"Authorization": "[SECRET_1]"',
    );
    expect(clean("GET /cb?code=ab12cd&state=1")).toBe(
      "GET /cb?code=[SECRET_1]&state=1",
    );
    expect(clean('"{\\"password\\":\\"abc\\"}"')).toBe(
      '"{\\"password\\":\\"[SECRET_1]\\"}"',
    );
  });

  it("finds secrets by form", () => {
    expect(clean("postgres://app:s3c:ret@db.example/x")).toBe(
      "postgres://app:[SECRET_1]@db.example/x",
    );
    expect(clean("Authorization: Bearer abc\nCookie: a=1; b=2")).toBe(
      "Authorization: Bearer [SECRET_1]\nCookie: [SECRET_2]",
    );
    expect(clean(join("key AKIA", "ABCDEFGHIJKLMNOP", " end"))).toBe(
      "key [SECRET_1] end",
    );
  });

  it("leaves ordinary text alone", () => {
    for (const text of [
      "code=404 max_tokens=512 token: null",
      "The password was wrong and the token expired.",
      "2026-12-22T10:15:30.123Z 12:34:56 took 1532 ms",
      "127.0.0.1 ::1 0.0.0.0 version 1.2.3",
      "order 1234567890123456 id 550e8400-e29b-41d4-a716-446655440000",
      "/home and C:\\Users",
      "std::vector a::b",
    ])
      expect(clean(text), text).toBe(text);
  });

  it("finds addresses, cards, phones and user names", () => {
    expect(clean("from 203.0.113.9:443 to 2001:db8::1, fe80::1%en0")).toBe(
      "from [IP_1]:443 to [IP_2], [IP_3]%en0",
    );
    expect(clean("card 4111 1111 1111 1111 ok")).toBe("card [CARD_1] ok");
    expect(clean("call +91 98765 43210 or (212) 555-0100")).toBe(
      "call [PHONE_1] or [PHONE_2]",
    );
    expect(clean("/home/asha/x C:\\Users\\Asha\\x")).toBe(
      "/home/[USER_1]/x C:\\Users\\[USER_2]\\x",
    );
  });

  it("hides own words and respects the switches", () => {
    expect(clean("Acme and ACME (x)", ["acme", " ", "(x)"])).toBe(
      "[WORD_1] and [WORD_1] [WORD_2]",
    );
    expect(
      redact("a@x.example password=abc", new Set<Kind>(["emails"]), []).text,
    ).toBe("[EMAIL_1] password=abc");
  });

  it("stays fast with long text", () => {
    const text = `${"a".repeat(200_000)} ${"1 ".repeat(100_000)} ${"x.y@".repeat(50_000)} ${"a:".repeat(50_000)}`;
    const start = performance.now();
    clean(text);
    expect(performance.now() - start).toBeLessThan(3000);
  });
});
