import ts from "typescript";
import { describe, expect, it } from "vitest";

import { generateCode, type CodeTarget } from "./logic";
import { singular, toGoName, toTypeName } from "./names";

const ORDERS = {
  id: 7,
  "customer-name": "Asha",
  note: null,
  total: 12.5,
  items: [
    { sku: "A1", qty: 2, tags: ["new"] },
    { sku: "B2", qty: 1, tags: [], discount: 0.5 },
    { sku: "C3", qty: 1, tags: [], discount: null },
  ],
  billing: { city: "Pune" },
  shipping: { city: "Mumbai" },
};

/** Generates code with the root name "Order". */
const generate = (value: unknown, target: CodeTarget = "interface") =>
  generateCode(value, { target, rootName: "Order" });

/** Lists TypeScript's complaints about generated types used for the given value. */
const typeErrors = (value: unknown): string[] => {
  const code = `${generate(value).replace(/export /g, "")}\nconst sample: Order = ${JSON.stringify(value)};`;
  const source = ts.createSourceFile("a.ts", code, ts.ScriptTarget.ES2022);
  const host = ts.createCompilerHost({});
  const program = ts.createProgram(
    ["a.ts"],
    { strict: true, noEmit: true, types: [], lib: ["lib.es2022.d.ts"] },
    {
      ...host,
      getSourceFile: (name, target) =>
        name === "a.ts" ? source : host.getSourceFile(name, target),
    },
  );
  return ts
    .getPreEmitDiagnostics(program)
    .map((item) => ts.flattenDiagnosticMessageText(item.messageText, " "));
};

describe("generateCode", () => {
  it("writes interfaces with optional, nullable and shared types", () => {
    expect(generate(ORDERS)).toBe(`export interface Order {
  id: number;
  "customer-name": string;
  note: null;
  total: number;
  items: Item[];
  billing: Billing;
  shipping: Billing;
}

export interface Billing {
  city: string;
}

export interface Item {
  sku: string;
  qty: number;
  tags: string[];
  discount?: number | null;
}
`);
  });

  it("writes Zod schemas with inner ones first", () => {
    expect(generate({ a: [{ b: 1, c: "x" }, { b: 2 }] }, "zod"))
      .toBe(`import { z } from "zod";

export const ASchema = z.object({
  b: z.number().int(),
  c: z.string().optional(),
});
export type A = z.infer<typeof ASchema>;

export const OrderSchema = z.object({
  a: z.array(ASchema),
});
export type Order = z.infer<typeof OrderSchema>;
`);
    expect(generate([1, "a", null], "zod")).toContain(
      "z.array(z.union([z.string(), z.number().int()]).nullable())",
    );
  });

  it("writes Go structs lined up like gofmt", () => {
    expect(
      generate(
        { user_id: 1, url: "x", rows: [{ a: 1.5 }, { a: 1, b: true }] },
        "go",
      ),
    ).toBe(`type Order struct {
	UserID int64  \`json:"user_id"\`
	URL    string \`json:"url"\`
	Rows   []Row  \`json:"rows"\`
}

type Row struct {
	A float64 \`json:"a"\`
	B *bool   \`json:"b,omitempty"\`
}
`);
  });

  it("writes a Go tag for the key -", () => {
    expect(generate({ "-": 1 }, "go")).toContain('json:"-,"');
  });

  it("handles lists, plain values and empty data at the top", () => {
    expect(generate([{ a: 1 }], "type")).toBe(
      "export type Order = OrderItem[];\n\nexport type OrderItem = {\n  a: number;\n};\n",
    );
    expect(generate("x")).toBe("export type Order = string;\n");
    expect(generate({})).toBe("export type Order = Record<string, unknown>;\n");
    expect(generate([])).toBe("export type Order = unknown[];\n");
  });

  it("recognises lookups by ID", () => {
    expect(
      generate({ users: { "101": { n: "a" }, "102": { n: "b", x: 1 } } }),
    ).toContain("users: Record<string, User>;");
    expect(generate([{ "1": 1, "2": 2 }, { a: 1 }])).toContain('"1"?: number;');
  });

  it("gives types that accept the sample they came from", () => {
    for (const value of [
      ORDERS,
      [{ a: 1 }, { a: "x", b: [null, 1, "y"] }],
      {
        data: { date: { x: 1 }, string: { y: [[1], ["a"]] } },
        list: [{ data: { z: 1 } }],
      },
      { "1a": { "b c": 1 }, "": { q: null }, नाम: { x: true } },
      { users: { "101": { n: "a" }, "102": { n: "b", x: 1 } } },
    ])
      expect(typeErrors(value)).toEqual([]);
  }, 30_000);
});

describe("names", () => {
  it("makes type names, Go names and singulars", () => {
    expect(
      ["order_items", "userID", "2fa", "date", "-"].map(toTypeName),
    ).toEqual(["OrderItems", "UserID", "Type2fa", "DateValue", ""]);
    expect(["user_id", "apiUrl", "2fa", "नाम"].map(toGoName)).toEqual([
      "UserID",
      "APIURL",
      "Field2fa",
      "Fieldनाम",
    ]);
    expect(
      [
        "Categories",
        "Addresses",
        "Boxes",
        "Status",
        "Movies",
        "Cases",
        "Data",
      ].map(singular),
    ).toEqual([
      "Category",
      "Address",
      "Box",
      "Status",
      "Movie",
      "Case",
      "Data",
    ]);
  });
});
