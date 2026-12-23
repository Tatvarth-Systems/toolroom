import { describe, expect, it } from "vitest";

import {
  multiply,
  readCode,
  replaceCode,
  type Operation,
} from "./content-code";

/** Turns text into bytes. */
const bytes = (text: string) => new TextEncoder().encode(text);

/** Reads all instructions of some code. */
const read = (text: string): Operation[] => {
  const found: Operation[] = [];
  readCode(bytes(text), (operation) => found.push(operation));
  return found;
};

describe("readCode", () => {
  it("reads numbers, names and operators", () => {
    const [first, second] = read("0.5 -.25 +3 rg\n/Im#201 Do");
    expect(first.operator).toBe("rg");
    expect(first.operands.map(({ number }) => number)).toEqual([0.5, -0.25, 3]);
    expect(second.operands[0].name).toBe("Im 1");
  });

  it("isn't fooled by operators inside texts, comments and lists", () => {
    const code =
      "(1 0 0 rg \\) (nested) k) Tj % 1 g\n[(a) -20 <61>] TJ /P <</MCID 0 /X [1 2]>> BDC";
    expect(read(code).map(({ operator }) => operator)).toEqual([
      "Tj",
      "TJ",
      "BDC",
    ]);
  });

  it("steps over a picture inside the code, even when its data looks like the end", () => {
    const code = "q BI /W 2 /H 2 /CS /RGB /BPC 8 ID ab EI\u0001 zz EI Q 1 g";
    const found = read(code);
    expect(found.map(({ operator }) => operator)).toEqual([
      "q",
      "BI",
      "Q",
      "g",
    ]);
    const { data } = found[1].picture!;
    expect(code.slice(...data)).toBe("ab EI\u0001 zz ");
  });

  it("copes with code that is cut off", () => {
    expect(read("1 0 0 rg (never closed")).toHaveLength(1);
    expect(read("[1 2")).toEqual([]);
    expect(read("")).toEqual([]);
  });
});

it("replaces stretches of code and keeps the rest", () => {
  const code = bytes("1 0 0 rg 5 5 m");
  const text = replaceCode(code, [{ start: 0, end: 8, text: "0.3 g" }]);
  expect(new TextDecoder().decode(text)).toBe("0.3 g 5 5 m");
});

it("chains transformations in the order PDF uses", () => {
  expect(multiply([2, 0, 0, 2, 0, 0], [1, 0, 0, 1, 10, 5])).toEqual([
    2, 0, 0, 2, 10, 5,
  ]);
});
