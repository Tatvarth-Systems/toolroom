import { describe, expect, it } from "vitest";

import { detectFormats, generateSchema, type SchemaOptions } from "./logic";

const options: SchemaOptions = {
  draft: "2020-12",
  required: true,
  formats: true,
  strict: false,
  examples: false,
  itemsAsSamples: false,
  title: "",
};

describe("detectFormats", () => {
  it("names a format only when validators accept the value", () => {
    for (const ok of [
      "https://example.com/a%20b?q=1#x",
      "http://[::1]:80/",
      "2026-01-31T23:59:60Z",
      "2026-01-31T10:15:00.5+05:30",
      "a.b+c@mail.example.co.in",
    ])
      expect(detectFormats(ok).size).toBe(1);
    for (const bad of [
      "https://example.com/पुणे",
      "https://example.com/{id}",
      "http://x.com/a|b",
      "http://x.com/%zz",
      "2026-01-31T10:10:60Z",
      "2026-01-31T10:10:00+99:99",
      "2026-01-31 10:10:00Z",
      "a..b@x.com",
      "राम@example.com",
      "<a@b.com>",
      "a@b_c.com",
    ])
      expect([bad, ...detectFormats(bad)]).toEqual([bad]);
  });

  it("recognises common string formats", () => {
    expect([...detectFormats("2026-11-02T10:15:00+05:30")]).toEqual([
      "date-time",
    ]);
    expect([...detectFormats("2026-02-28")]).toEqual(["date"]);
    expect([...detectFormats("2026-02-30")]).toEqual([]);
    expect([...detectFormats("asha@example.com")]).toEqual(["email"]);
    expect([...detectFormats("https://example.com/a?b=1")]).toEqual(["uri"]);
    expect([...detectFormats("1b4e28ba-2fa1-11d2-883f-0016d3cca427")]).toEqual([
      "uuid",
    ]);
    expect([...detectFormats("192.168.1.10")]).toEqual(["ipv4"]);
    expect([...detectFormats("Pune")]).toEqual([]);
  });
});

describe("generateSchema", () => {
  it("describes a document", () => {
    expect(
      generateSchema(
        {
          id: 1,
          name: "Asha",
          price: 2.5,
          tags: ["a"],
          paid: true,
          coupon: null,
          email: "a@b.co",
        },
        options,
      ),
    ).toEqual({
      $schema: "https://json-schema.org/draft/2020-12/schema",
      type: "object",
      properties: {
        id: { type: "integer" },
        name: { type: "string" },
        price: { type: "number" },
        tags: { type: "array", items: { type: "string" } },
        paid: { type: "boolean" },
        coupon: { type: "null" },
        email: { type: "string", format: "email" },
      },
      required: ["id", "name", "price", "tags", "paid", "coupon", "email"],
    });
  });

  it("merges list items: optional keys, mixed types and integer with number", () => {
    const schema = generateSchema(
      [
        { id: 1, total: 10, coupon: "X", when: "2026-01-01" },
        { id: 2, total: 10.5, coupon: null, when: "not a date" },
        { id: 3, total: 3 },
      ],
      options,
    );
    expect(schema.items).toEqual({
      type: "object",
      properties: {
        id: { type: "integer" },
        total: { type: "number" },
        coupon: { type: ["string", "null"] },
        when: { type: "string" },
      },
      required: ["id", "total"],
    });
  });

  it("treats list items as separate samples when asked", () => {
    const schema = generateSchema([{ a: 1 }, { a: 2, b: "x" }], {
      ...options,
      itemsAsSamples: true,
      title: " Order ",
    });
    expect(schema).toEqual({
      $schema: "https://json-schema.org/draft/2020-12/schema",
      title: "Order",
      type: "object",
      properties: { a: { type: "integer" }, b: { type: "string" } },
      required: ["a"],
    });
  });

  it("applies draft, strict, examples and no-required options", () => {
    const schema = generateSchema(
      { a: { b: "x" } },
      {
        ...options,
        draft: "07",
        strict: true,
        examples: true,
        required: false,
        formats: false,
      },
    );
    expect(schema).toEqual({
      $schema: "http://json-schema.org/draft-07/schema#",
      type: "object",
      properties: {
        a: {
          type: "object",
          properties: { b: { type: "string", examples: ["x"] } },
          additionalProperties: false,
        },
      },
      additionalProperties: false,
    });
  });

  it("handles empty lists, nested lists and objects mixed with other types", () => {
    expect(
      generateSchema({ a: [], b: [[1], [2.5]], c: [{ x: 1 }, "s"] }, options)
        .properties,
    ).toEqual({
      a: { type: "array" },
      b: { type: "array", items: { type: "array", items: { type: "number" } } },
      c: {
        type: "array",
        items: {
          type: ["object", "string"],
          properties: { x: { type: "integer" } },
          required: ["x"],
        },
      },
    });
  });

  it("keeps a __proto__ key as a normal property", () => {
    const schema = generateSchema(JSON.parse('{"__proto__": 1}'), options);
    expect(Object.keys(schema.properties as object)).toEqual(["__proto__"]);
  });
});
