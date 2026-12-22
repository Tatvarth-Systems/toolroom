import { describe, expect, it } from "vitest";

import { checkBalanced, normalizeFilters, runQuery } from "./logic";

const json = {
  data: [
    { id: "a", total: 10, customer: { city: "Pune" }, tags: ["x"] },
    { id: "b", total: 50, tags: [] },
  ],
  "odd key": 1,
};

/** Returns just the paths of a query's matches. */
const paths = (expression: string) => {
  const result = runQuery(json, expression);
  return result.ok ? result.matches.map((match) => match.path) : result.error;
};

describe("runQuery", () => {
  it("returns values with readable paths and pointers", () => {
    const result = runQuery(json, "$.data[*].id");
    expect(result).toEqual({
      ok: true,
      matches: [
        { path: "$.data[0].id", pointer: "/data/0/id", value: "a" },
        { path: "$.data[1].id", pointer: "/data/1/id", value: "b" },
      ],
      total: 2,
      expression: "$.data[*].id",
      rewritten: false,
    });
  });

  it("supports recursive descent, slices, quoted keys and filters", () => {
    expect(paths("$..city")).toEqual(["$.data[0].customer.city"]);
    expect(paths("$.data[-1:]")).toEqual(["$.data[1]"]);
    expect(paths("$['odd key']")).toEqual(["$['odd key']"]);
    expect(paths("$.data[?(@.total > 20)].id")).toEqual(["$.data[1].id"]);
    expect(paths("$.data[?(@.tags.length > 0)]")).toEqual(["$.data[0]"]);
  });

  it("skips items a filter can't read instead of failing", () => {
    expect(paths("$.data[?(@.customer.city == 'Pune')].id")).toEqual([
      "$.data[0].id",
    ]);
  });

  it("accepts RFC 9535 filters without parentheses", () => {
    const result = runQuery(json, "$.data[?@.total>20].id");
    expect(result).toMatchObject({
      ok: true,
      rewritten: true,
      expression: "$.data[?(@.total>20)].id",
    });
    expect(paths("$.data[?@.total>20].id")).toEqual(["$.data[1].id"]);
  });

  it("refuses code that reaches outside the data", () => {
    expect(paths("$.data[?(@.constructor.constructor('return 1')())]")).toEqual(
      [],
    );
  });

  it("explains broken expressions", () => {
    expect(paths("$.data[")).toBe("A “[” is never closed.");
    expect(paths("$.data[?(@.total >)]")).toMatch(/Expected expression/);
    expect(paths("   ")).toMatch(/Enter a JSONPath/);
  });
});

describe("checkBalanced", () => {
  it("finds unclosed and stray brackets and quotes", () => {
    expect(checkBalanced("$.a[?(@.b=='x]')]")).toBeNull();
    expect(checkBalanced("$.a]")).toBe("Unexpected “]” at character 4.");
    expect(checkBalanced("$['a")).toBe("A single quote is never closed.");
  });
});

describe("normalizeFilters", () => {
  it("wraps only unparenthesised filters", () => {
    expect(normalizeFilters("$[?(@.a)]")).toEqual({
      expression: "$[?(@.a)]",
      rewritten: false,
    });
    expect(normalizeFilters("$[?@.tags[0]=='x'].id")).toEqual({
      expression: "$[?(@.tags[0]=='x')].id",
      rewritten: true,
    });
    expect(normalizeFilters("$[?@.name==']'].id")).toEqual({
      expression: "$[?(@.name==']')].id",
      rewritten: true,
    });
  });
});
