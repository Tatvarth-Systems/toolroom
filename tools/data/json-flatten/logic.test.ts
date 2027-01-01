import { describe, expect, it } from "vitest";

import {
  flattenJson,
  parseKey,
  unflattenJson,
  type FlattenOptions,
  type UnflattenOptions,
} from "./logic";

const flat: FlattenOptions = {
  separator: ".",
  arrays: "separator",
  keepEmpty: true,
  eachItem: false,
};
const unflat: UnflattenOptions = {
  separator: ".",
  numbersMakeLists: true,
  eachItem: false,
};

const nested = {
  id: 1,
  customer: { name: "Asha", address: { city: "Pune" } },
  items: [{ sku: "A", qty: 2 }, "gift"],
  tags: [],
  meta: {},
  coupon: null,
};

describe("flattenJson", () => {
  it("warns about keys that read as list positions", () => {
    const result = flattenJson(
      { sales: { "2024": 1 } },
      { separator: ".", arrays: "separator", keepEmpty: true, eachItem: false },
    );
    expect("warnings" in result && result.warnings[0]).toContain("“2024”");
  });

  it("flattens objects and lists into one level", () => {
    expect(flattenJson(nested, flat)).toEqual({
      value: {
        id: 1,
        "customer.name": "Asha",
        "customer.address.city": "Pune",
        "items.0.sku": "A",
        "items.0.qty": 2,
        "items.1": "gift",
        tags: [],
        meta: {},
        coupon: null,
      },
      keys: 9,
      warnings: [],
    });
  });

  it("supports bracket indexes, other separators and dropping empty values", () => {
    const result = flattenJson(nested, {
      ...flat,
      separator: "/",
      arrays: "brackets",
      keepEmpty: false,
    });
    expect(result).toMatchObject({
      value: {
        "items[0]/sku": "A",
        "items[1]": "gift",
        "customer/address/city": "Pune",
      },
    });
    expect(
      "value" in result && Object.keys(result.value as object),
    ).not.toContain("tags");
  });

  it("flattens each item of a list on its own", () => {
    expect(
      flattenJson([{ a: { b: 1 } }, { a: { c: 2 } }], {
        ...flat,
        eachItem: true,
      }),
    ).toEqual({
      value: [{ "a.b": 1 }, { "a.c": 2 }],
      keys: 2,
      warnings: [],
    });
  });

  it("warns when keys already contain the separator or collide", () => {
    const result = flattenJson({ "a.b": 1, a: { b: 2 } }, flat);
    expect(result).toMatchObject({ value: { "a.b": 2 }, keys: 1 });
    expect("warnings" in result && result.warnings).toHaveLength(2);
  });

  it("refuses a bare value", () => {
    expect(flattenJson(5, flat)).toEqual({
      error: "Flattening needs an object or a list.",
    });
  });
});

describe("parseKey", () => {
  it("reads separators and bracket indexes", () => {
    expect(parseKey("items[0][1].name", ".", true)).toEqual([
      "items",
      0,
      1,
      "name",
    ]);
    expect(parseKey("items.0.name", ".", true)).toEqual(["items", 0, "name"]);
    expect(parseKey("items.0.name", ".", false)).toEqual([
      "items",
      "0",
      "name",
    ]);
    expect(parseKey("a.01", ".", true)).toEqual(["a", "01"]);
    expect(parseKey("a.99999999", ".", true)).toEqual(["a", "99999999"]);
    expect(parseKey("a[99999999]", ".", true)).toEqual(["a[99999999]"]);
  });
});

describe("unflattenJson", () => {
  it("round-trips a flattened value", () => {
    const flattened = flattenJson(nested, flat);
    expect(
      "value" in flattened && unflattenJson(flattened.value, unflat),
    ).toMatchObject({ value: nested });
    const brackets = flattenJson(nested, { ...flat, arrays: "brackets" });
    expect(
      "value" in brackets && unflattenJson(brackets.value, unflat),
    ).toMatchObject({ value: nested });
  });

  it("fills gaps in lists with null and keeps names as text when asked", () => {
    expect(unflattenJson({ "a.2": "x" }, unflat)).toMatchObject({
      value: { a: [null, null, "x"] },
    });
    expect(
      unflattenJson({ "a.2": "x" }, { ...unflat, numbersMakeLists: false }),
    ).toMatchObject({ value: { a: { 2: "x" } } });
  });

  it("explains clashing keys", () => {
    expect(unflattenJson({ a: 1, "a.b": 2 }, unflat)).toEqual({
      error:
        "“a.b” needs a nested value where another key already set a plain value.",
    });
    expect(unflattenJson({ "a.b": 2, a: 1 }, unflat)).toMatchObject({
      error: expect.stringContaining("“a”"),
    });
    expect(unflattenJson({ "a.0": 1, "a.b": 2 }, unflat)).toMatchObject({
      error: expect.stringContaining("mixes"),
    });
  });

  it("keeps __proto__ as plain data", () => {
    const result = unflattenJson(
      JSON.parse('{"__proto__.polluted": true}'),
      unflat,
    );
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect("value" in result && Object.keys(result.value as object)).toEqual([
      "__proto__",
    ]);
  });

  it("unflattens each item of a list", () => {
    expect(
      unflattenJson([{ "a.b": 1 }, { "a.b": 2 }], {
        ...unflat,
        eachItem: true,
      }),
    ).toMatchObject({
      value: [{ a: { b: 1 } }, { a: { b: 2 } }],
    });
  });
});
