import { describe, expect, it } from "vitest";

import {
  findRowSources,
  flattenRecord,
  jsonToCsv,
  pickRowSource,
  type JsonToCsvOptions,
} from "./logic";

const options: JsonToCsvOptions = {
  arrays: "join",
  delimiter: ",",
  header: true,
  bom: false,
  guardFormulas: false,
};

/** Converts and returns the CSV, or the error message. */
const convert = (value: unknown, overrides: Partial<JsonToCsvOptions> = {}) => {
  const result = jsonToCsv(JSON.stringify(value), { ...options, ...overrides });
  return result.ok ? result.output : result.error.message;
};

describe("jsonToCsv", () => {
  it("keeps every digit, and the other fields of an object with a list", () => {
    /** Converts JSON text with the default options. */
    const text = (json: string) => {
      const result = jsonToCsv(json, options);
      return result.ok ? result.output : result.error.message;
    };
    expect(text('[{"id":12345678901234567890,"p":2450.00,"l":[1.0]}]')).toBe(
      "id,p,l\r\n12345678901234567890,2450.00,1.0",
    );
    expect(text('{"id":1,"name":"x","tags":["a","b"]}')).toBe(
      "id,name,tags\r\n1,x,a; b",
    );
    expect(text('{"my.data":[{"a":1},{"a":2}]}')).toBe("a\r\n1\r\n2");
  });

  it("writes one row per object with columns in first-seen order", () => {
    expect(
      convert([
        { a: 1, b: "x" },
        { b: "y", c: true },
      ]),
    ).toBe("a,b,c\r\n1,x,\r\n,y,true");
  });

  it("flattens nested objects to dotted columns", () => {
    expect(
      convert([{ id: 1, address: { city: "Pune", geo: { lat: 18.5 } } }]),
    ).toBe("id,address.city,address.geo.lat\r\n1,Pune,18.5");
  });

  it("joins, stringifies or spreads arrays", () => {
    const data = [{ tags: ["a", "b"] }];
    expect(convert(data)).toBe("tags\r\na; b");
    expect(convert(data, { arrays: "json" })).toBe('tags\r\n"[""a"",""b""]"');
    expect(convert(data, { arrays: "columns" })).toBe("tags.0,tags.1\r\na,b");
  });

  it("keeps arrays of objects as JSON when joining", () => {
    expect(convert([{ items: [{ sku: 1 }] }])).toBe('items\r\n"[{""sku"":1}]"');
  });

  it("finds the rows inside a wrapper object", () => {
    const result = jsonToCsv(
      JSON.stringify({ meta: { page: 1 }, data: [{ x: 1 }, { x: 2 }] }),
      options,
    );
    expect(result.ok && result.path).toBe("data");
    expect(result.ok && result.output).toBe("x\r\n1\r\n2");
  });

  it("writes a single object as one row and primitives as a value column", () => {
    expect(convert({ a: 1, b: null })).toBe("a,b\r\n1,");
    expect(convert([1, "two"])).toBe("value\r\n1\r\ntwo");
  });

  it("can leave out the header, change the separator and add a BOM", () => {
    expect(
      convert([{ a: 1, b: 2 }], { header: false, delimiter: ";", bom: true }),
    ).toBe("\uFEFF1;2");
  });

  it("reports invalid JSON", () => {
    expect(jsonToCsv("[{", options).ok).toBe(false);
  });
});

describe("findRowSources and pickRowSource", () => {
  it("prefers the longest array of objects", () => {
    const sources = findRowSources({
      tags: ["a", "b", "c"],
      items: [{ id: 1 }, { id: 2 }],
    });
    expect(sources).toEqual([
      { path: "", keys: [], count: 1, objects: true },
      { path: "tags", keys: ["tags"], count: 3, objects: false },
      { path: "items", keys: ["items"], count: 2, objects: true },
    ]);
    expect(pickRowSource(sources)?.path).toBe("items");
  });
});

describe("flattenRecord", () => {
  it("writes empty objects and arrays as empty cells", () => {
    expect([...flattenRecord({ a: {}, b: [] }, "join")]).toEqual([
      ["a", ""],
      ["b", ""],
    ]);
  });
});
